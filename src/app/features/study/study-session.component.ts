import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { DeckService, Deck, Card } from '../../core/services/deck.service';
import { FlashcardComponent } from './flashcard/flashcard.component';
import { combineLatest, switchMap, map, tap, Observable } from 'rxjs';

interface StudyState {
  deck: Deck | null;
  cards: Card[];
  currentIndex: number;
  correctCount: number;
  incorrectCount: number;
  sessionComplete: boolean;
}

@Component({
  standalone: true,
  selector: 'app-study-session',
  imports: [CommonModule, RouterModule, FlashcardComponent],
  template: `
    <div class="study-container">
      <ng-container *ngIf="studyState$ | async as state">
        <!-- Header -->
        <div class="study-header">
          <button routerLink="/dashboard" class="btn-back">← Back</button>
          <h1>{{ state.deck?.title }}</h1>
          <div class="progress-info">
            {{ state.currentIndex + 1 }}/{{ state.cards.length }}
          </div>
        </div>

        <!-- Progress Bar -->
        <div class="progress-bar-container">
          <div class="progress-bar">
            <div
              class="progress-fill"
              [style.width.%]="((state.currentIndex + 1) / state.cards.length) * 100"
            ></div>
          </div>
        </div>

        <!-- Flashcard or Complete Screen -->
        <div class="study-content">
          <div *ngIf="!state.sessionComplete && state.cards[state.currentIndex]">
            <app-flashcard
              [card]="state.cards[state.currentIndex]"
              (correct)="onCardCorrect()"
              (incorrect)="onCardIncorrect()"
            />
          </div>

          <div *ngIf="state.sessionComplete" class="session-complete">
            <h2>Session Complete! 🎉</h2>
            <div class="stats">
              <div class="stat">
                <span class="stat-label">Correct</span>
                <span class="stat-value correct">{{ state.correctCount }}</span>
              </div>
              <div class="stat">
                <span class="stat-label">Not Sure</span>
                <span class="stat-value incorrect">{{ state.incorrectCount }}</span>
              </div>
              <div class="stat">
                <span class="stat-label">Accuracy</span>
                <span class="stat-value">
                  {{
                    state.correctCount + state.incorrectCount > 0
                      ? (state.correctCount / (state.correctCount + state.incorrectCount)) * 100
                      : 0 | number : '0.0-0'
                  }}%
                </span>
              </div>
            </div>
            <div class="actions">
              <button (click)="restartSession()" class="btn btn-primary">Study Again</button>
              <button routerLink="/dashboard" class="btn btn-secondary">Back to Decks</button>
            </div>
          </div>
        </div>
      </ng-container>

      <ng-container *ngIf="!(studyState$ | async)">
        <p>Loading study session...</p>
      </ng-container>
    </div>
  `,
  styles: `
    .study-container {
      max-width: 700px;
      margin: 0 auto;
      padding: 2rem;
    }

    .study-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 2rem;
      gap: 1rem;
    }

    .btn-back {
      background: none;
      border: none;
      font-size: 1.2rem;
      cursor: pointer;
      color: #667eea;
      font-weight: 600;
      padding: 0.5rem 1rem;
      border-radius: 6px;
      transition: all 0.3s;
    }

    .btn-back:hover {
      background-color: #f0f0f0;
    }

    .progress-info {
      color: #666;
      font-weight: 600;
      font-size: 0.95rem;
    }

    .progress-bar-container {
      width: 100%;
      margin-bottom: 2rem;
    }

    .progress-bar {
      width: 100%;
      height: 6px;
      background-color: #e0e0e0;
      border-radius: 3px;
      overflow: hidden;
    }

    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, #667eea, #764ba2);
      transition: width 0.3s ease;
    }

    .study-content {
      min-height: 400px;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }

    .session-complete {
      text-align: center;
      padding: 2rem;
      background-color: #f8f9fa;
      border-radius: 12px;
      border: 2px solid #e0e0e0;
    }

    .session-complete h2 {
      font-size: 2rem;
      color: #333;
      margin-bottom: 2rem;
    }

    .stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    .stat {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .stat-label {
      font-size: 0.9rem;
      color: #666;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .stat-value {
      font-size: 2rem;
      font-weight: 700;
      color: #333;
    }

    .stat-value.correct {
      color: #51cf66;
    }

    .stat-value.incorrect {
      color: #ff6b6b;
    }

    .actions {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
      justify-content: center;
    }

    .btn {
      padding: 0.75rem 2rem;
      border: none;
      border-radius: 8px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
    }

    .btn-primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 12px rgba(102, 126, 234, 0.4);
    }

    .btn-secondary {
      background-color: #e0e0e0;
      color: #333;
    }

    .btn-secondary:hover {
      background-color: #d0d0d0;
      transform: translateY(-2px);
    }

    h1 {
      flex: 1;
      font-size: 1.5rem;
      color: #333;
      margin: 0;
    }
  `,
})
export class StudySessionComponent implements OnInit {
  private readonly deckService = inject(DeckService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  private deckId$ = this.route.params.pipe(map(p => p['deckId']));

  studyState$: Observable<StudyState> = this.deckId$.pipe(
    switchMap(deckId => {
      if (!deckId) return [];
      return combineLatest([
        this.deckService.deck$(deckId),
        this.deckService.cards$(deckId),
      ]).pipe(
        map(([deck, cards]) => {
          const localState = this.getLocalStudyState();
          return {
            ...localState,
            deck,
            cards: cards || [],
          } as StudyState;
        }),
      );
    }),
  );

  private localStudyState: StudyState | null = null;

  ngOnInit() {
    this.studyState$.pipe(tap(state => (this.localStudyState = state))).subscribe();
  }

  onCardCorrect() {
    if (this.localStudyState) {
      const card = this.localStudyState.cards[this.localStudyState.currentIndex];
      if (card && card.id && this.localStudyState.deck?.id) {
        const newLevel = Math.min(5, (card.masteryLevel || 0) + 1);
        this.deckService
          .updateCardMastery(this.localStudyState.deck.id, card.id, newLevel)
          .then(() => {}).catch(() => {});
      }
      this.moveToNextCard(true);
    }
  }

  onCardIncorrect() {
    if (this.localStudyState) {
      const card = this.localStudyState.cards[this.localStudyState.currentIndex];
      if (card && card.id && this.localStudyState.deck?.id) {
        const newLevel = Math.max(0, (card.masteryLevel || 0) - 1);
        this.deckService
          .updateCardMastery(this.localStudyState.deck.id, card.id, newLevel)
          .then(() => {}).catch(() => {});
      }
      this.moveToNextCard(false);
    }
  }

  private moveToNextCard(correct: boolean) {
    if (!this.localStudyState) return;

    const newIndex = this.localStudyState.currentIndex + 1;
    const total = this.localStudyState.cards.length;

    this.localStudyState.currentIndex = newIndex;
    if (correct) this.localStudyState.correctCount++;
    else this.localStudyState.incorrectCount++;

    if (newIndex >= total) {
      this.localStudyState.sessionComplete = true;
    }
  }

  restartSession() {
    this.localStudyState = this.getInitialState();
  }

  private getInitialState(): StudyState {
    return {
      deck: null,
      cards: [],
      currentIndex: 0,
      correctCount: 0,
      incorrectCount: 0,
      sessionComplete: false,
    };
  }

  private getLocalStudyState(): StudyState {
    return this.localStudyState || this.getInitialState();
  }
}
