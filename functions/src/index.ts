import * as admin from "firebase-admin";
import {onCall, HttpsError} from "firebase-functions/v2/https";
import {setGlobalOptions} from "firebase-functions/v2/options";
import {GoogleGenerativeAI} from "@google/generative-ai";

setGlobalOptions({maxInstances: 10});

admin.initializeApp();
const db = admin.firestore();

const geminiApiKey = process.env.GEMINI_API_KEY || "";
const genAI = new GoogleGenerativeAI(geminiApiKey);
const model = genAI.getGenerativeModel({model: "gemini-1.5-pro"});

export const generateDeckFromText = onCall(
  {region: "us-central1"},
  async (request) => {
    const auth = request.auth;
    if (!auth) {
      throw new HttpsError("unauthenticated", "Login required");
    }

    const {deckId, rawText, title} = request.data as {
      deckId: string;
      rawText: string;
      title?: string;
    };

    if (!deckId || !rawText) {
      throw new HttpsError(
        "invalid-argument",
        "deckId and rawText are required",
      );
    }

    const deckRef = db.collection("decks").doc(deckId);

    await deckRef.update({
      status: "processing",
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    const prompt = `
You are an AI study assistant.
Given the following study notes, create 15 high‑quality flashcards as JSON.

Each card must have: question, answer, explanation.

Return ONLY valid JSON like:
[
  { "question": "...", "answer": "...", "explanation": "..." },
  ...
]

Notes:
${rawText}
`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    let cards: Array<{question: string; answer: string; explanation?: string}>;
    try {
      cards = JSON.parse(text);
    } catch (e) {
      throw new HttpsError(
        "internal",
        "Failed to parse AI response as JSON",
      );
    }

    const batch = db.batch();
    const cardsCol = deckRef.collection("cards");

    cards.forEach((card) => {
      const ref = cardsCol.doc();
      batch.set(ref, {
        question: card.question,
        answer: card.answer,
        explanation: card.explanation ?? "",
        masteryLevel: 0,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    });

    batch.update(deckRef, {
      status: "ready",
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    await batch.commit();

    return {count: cards.length, title: title ?? null};
  }
);
