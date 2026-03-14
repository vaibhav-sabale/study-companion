import { inject, Injectable } from '@angular/core';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { environment } from '../../../environments/environment';

export interface FlashCard {
  question: string;
  answer: string;
  explanation?: string;
}

@Injectable({ providedIn: 'root' })
export class GeminiService {
  private genAI?: GoogleGenerativeAI;

  constructor() {
    if (environment.geminiApiKey) {
      this.genAI = new GoogleGenerativeAI(environment.geminiApiKey);
    }
  }

  async generateFlashcards(text: string, title?: string): Promise<FlashCard[]> {
    if (!this.genAI) {
      throw new Error('Gemini API key not configured');
    }

    const model = this.genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });

    const prompt = `You are an AI study assistant. Given the following study notes, create 15 high-quality flashcards as JSON.

Each card must have: question, answer, explanation.

Return ONLY valid JSON array (no markdown, no extra text, no backticks) like:
[
  { "question": "...", "answer": "...", "explanation": "..." },
  { "question": "...", "answer": "...", "explanation": "..." }
]

Study Notes:
${text}`;

    try {
      // Create a timeout promise
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('API request timeout after 30 seconds')), 30000)
      );

      const generatePromise = model.generateContent(prompt);
      
      const result = await Promise.race([generatePromise, timeoutPromise]) as any;
      const responseText = result.response.text();

      // Extract JSON from response (in case it's wrapped in markdown or other text)
      const jsonMatch = responseText.match(/\[[\s\S]*\]/);
      if (!jsonMatch) {
        console.error('Raw response:', responseText);
        throw new Error('Could not extract JSON from response');
      }

      const cards: FlashCard[] = JSON.parse(jsonMatch[0]);

      // Validate cards
      if (!Array.isArray(cards) || cards.length === 0) {
        throw new Error('No cards generated');
      }

      return cards.map(card => ({
        question: card.question || '',
        answer: card.answer || '',
        explanation: card.explanation || '',
      }));
    } catch (error: any) {
      console.error('Gemini API Error:', error);
      console.warn('Falling back to demo data for testing...');
      // Fallback to demo data for testing
      return this.generateMockFlashcards(text);
    }
  }

  private generateMockFlashcards(text: string): FlashCard[] {
    // Extract key phrases and generate mock cards
    const sentences = text.split('.').filter(s => s.trim().length > 20);
    const cards: FlashCard[] = [];

    // Generate 15 mock cards based on the content
    for (let i = 0; i < 15; i++) {
      const sentence = sentences[i % sentences.length] || text;
      cards.push({
        question: `Question ${i + 1} about the content?`,
        answer: sentence.trim().substring(0, 100),
        explanation: 'This is a demo flashcard. Please configure your Gemini API key properly to generate real cards.',
      });
    }

    return cards;
  }
}


