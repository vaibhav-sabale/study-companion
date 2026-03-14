import { inject, Injectable } from '@angular/core';
import {
  collection,
  addDoc,
  collectionData,
  doc,
  Firestore,
  query,
  where,
  orderBy,
  Timestamp,
  docData,
  updateDoc,
  writeBatch,
} from '@angular/fire/firestore';
import { Auth } from '@angular/fire/auth';
import { Storage, ref, uploadBytesResumable, uploadBytes, getMetadata } from '@angular/fire/storage';
import { Observable } from 'rxjs';
import { GeminiService } from './gemini.service';

export interface Deck {
  id?: string;
  ownerId: string;
  title: string;
  sourceType: 'text' | 'pdf';
  status: 'pending' | 'processing' | 'ready' | 'error';
  createdAt: Timestamp;
  updatedAt: Timestamp;
  errorMessage?: string;
  rawText?: string;
  pdfPath?: string;
}

export interface Card {
  id?: string;
  question: string;
  answer: string;
  explanation?: string;
  masteryLevel: number;
  lastReviewedAt?: Timestamp;
}

@Injectable({ providedIn: 'root' })
export class DeckService {
  private readonly firestore = inject(Firestore);
  private readonly auth = inject(Auth);
  private readonly storage = inject(Storage);
  private readonly gemini = inject(GeminiService);

  private decksCollection() {
    return collection(this.firestore, 'decks');
  }

  createDeckFromText(title: string, text: string): Promise<string> {
    const user = this.auth.currentUser;
    if (!user) {
      return Promise.reject(new Error('Not authenticated'));
    }

    const now = Timestamp.now();
    const deck: Deck = {
      ownerId: user.uid,
      title,
      sourceType: 'text',
      status: 'processing',
      createdAt: now,
      updatedAt: now,
      rawText: text,
    };

    return addDoc(this.decksCollection(), deck).then(async deckRef => {
      const deckId = deckRef.id;

      try {
        // Generate flashcards using Gemini
        const cards = await this.gemini.generateFlashcards(text, title);

        // Batch write cards to Firestore
        const batch = writeBatch(this.firestore);
        const cardsCollection = collection(this.firestore, `decks/${deckId}/cards`);

        cards.forEach(card => {
          const cardRef = doc(cardsCollection);
          batch.set(cardRef, {
            question: card.question,
            answer: card.answer,
            explanation: card.explanation || '',
            masteryLevel: 0,
            createdAt: Timestamp.now(),
          });
        });

        // Update deck status to ready
        batch.update(deckRef, {
          status: 'ready',
          updatedAt: Timestamp.now(),
        });

        await batch.commit();
        return deckId;
      } catch (error: any) {
        // Update deck status to error
        await updateDoc(deckRef, {
          status: 'error',
          errorMessage: error?.message || 'Failed to generate flashcards',
          updatedAt: Timestamp.now(),
        });
        throw error;
      }
    });
  }

  createDeckFromPDF(
    title: string,
    file: File,
    onProgress: (progress: number) => void,
  ): Promise<string> {
    const user = this.auth.currentUser;
    if (!user) {
      return Promise.reject(new Error('Not authenticated'));
    }

    const now = Timestamp.now();
    const deck: Deck = {
      ownerId: user.uid,
      title,
      sourceType: 'pdf',
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    };

    return addDoc(this.decksCollection(), deck).then(async deckRef => {
      const deckId = deckRef.id;
      const storageRef = ref(this.storage, `decks/${deckId}/upload/${file.name}`);

      const uploadTask = uploadBytesResumable(storageRef, file);

      return new Promise<string>((resolve, reject) => {
        uploadTask.on(
          'state_changed',
          snapshot => {
            const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            onProgress(progress);
          },
          error => {
            reject(error);
          },
          async () => {
            await updateDoc(deckRef, {
              pdfPath: `decks/${deckId}/upload/${file.name}`,
            });
            resolve(deckId);
          },
        );
      });
    });
  }

  decksForCurrentUser$(): Observable<Deck[]> {
    const user = this.auth.currentUser;
    if (!user) {
      return collectionData(query(this.decksCollection(), where('ownerId', '==', '__none__')), {
        idField: 'id',
      }) as Observable<Deck[]>;
    }

    const q = query(
      this.decksCollection(),
      where('ownerId', '==', user.uid),
      orderBy('createdAt', 'desc'),
    );
    return collectionData(q, { idField: 'id' }) as Observable<Deck[]>;
  }

  deck$(deckId: string): Observable<Deck> {
    const ref = doc(this.firestore, `decks/${deckId}`);
    return docData(ref, { idField: 'id' }) as Observable<Deck>;
  }

  cards$(deckId: string): Observable<Card[]> {
    const q = query(collection(this.firestore, `decks/${deckId}/cards`), orderBy('masteryLevel', 'asc'));
    return collectionData(q, { idField: 'id' }) as Observable<Card[]>;
  }

  updateCardMastery(deckId: string, cardId: string, masteryLevel: number): Promise<void> {
    const ref = doc(this.firestore, `decks/${deckId}/cards/${cardId}`);
    return updateDoc(ref, {
      masteryLevel,
      lastReviewedAt: Timestamp.now(),
    });
  }
}

