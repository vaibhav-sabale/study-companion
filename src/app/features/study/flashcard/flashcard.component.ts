import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { trigger, state, style, transition, animate } from '@angular/animations';
import { Card } from '../../../core/services/deck.service';

@Component({
  standalone: true,
  selector: 'app-flashcard',
  imports: [CommonModule],
  template: `
    <div class="flashcard-container">
      <div
        class="flashcard"
        [@flip]="isFlipped ? 'back' : 'front'"
        (click)="toggleFlip()"
        [class.flipped]="isFlipped"
      >
        <div class="flashcard-inner">
          <div class="flashcard-front">
            <p class="flashcard-label">Question</p>
            <p class="flashcard-text">{{ card?.question }}</p>
            <p class="flashcard-hint">Click to reveal answer</p>
          </div>
          <div class="flashcard-back">
            <p class="flashcard-label">Answer</p>
            <p class="flashcard-text">{{ card?.answer }}</p>
            <p class="flashcard-explanation" *ngIf="card && card.explanation">
              💡 {{ card.explanation }}
            </p>
          </div>
        </div>
      </div>

      <div class="card-actions">
        <button (click)="markIncorrect()" class="btn btn-incorrect">Not sure</button>
        <button (click)="markCorrect()" class="btn btn-correct">Got it!</button>
      </div>

      <div class="mastery-indicator">
        <span>Mastery: </span>
        <div class="mastery-bar">
          <div class="mastery-fill" [style.width.%]="(card?.masteryLevel || 0) * 20"></div>
        </div>
        <span>{{ card?.masteryLevel || 0 }}/5</span>
      </div>
    </div>
  `,
  styles: `
    .flashcard-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2rem;
      perspective: 1000px;
    }

    .flashcard {
      width: 100%;
      max-width: 500px;
      height: 350px;
      cursor: pointer;
      position: relative;
      transform-style: preserve-3d;
    }

    .flashcard-inner {
      position: relative;
      width: 100%;
      height: 100%;
      text-align: center;
      transition: transform 0.6s;
      transform-style: preserve-3d;
    }

    .flashcard-front,
    .flashcard-back {
      position: absolute;
      width: 100%;
      height: 100%;
      backface-visibility: hidden;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      padding: 2rem;
      border-radius: 12px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      border: 2px solid #e0e0e0;
    }

    .flashcard-front {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      font-size: 1.2rem;
    }

    .flashcard-back {
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      color: white;
      transform: rotateY(180deg);
    }

    .flashcard.flipped .flashcard-inner {
      transform: rotateY(180deg);
    }

    .flashcard-label {
      font-size: 0.9rem;
      opacity: 0.9;
      margin: 0 0 1rem 0;
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    .flashcard-text {
      font-size: 1.5rem;
      font-weight: 600;
      margin: 0;
      line-height: 1.6;
    }

    .flashcard-explanation {
      font-size: 0.95rem;
      margin-top: 1.5rem;
      opacity: 0.95;
      font-style: italic;
    }

    .flashcard-hint {
      font-size: 0.85rem;
      opacity: 0.7;
      margin-top: 2rem;
    }

    .card-actions {
      display: flex;
      gap: 1rem;
      width: 100%;
      max-width: 400px;
    }

    .btn {
      flex: 1;
      padding: 0.75rem 1.5rem;
      border: none;
      border-radius: 8px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
    }

    .btn-incorrect {
      background-color: #ff6b6b;
      color: white;
    }

    .btn-incorrect:hover {
      background-color: #ee5a52;
      transform: translateY(-2px);
    }

    .btn-correct {
      background-color: #51cf66;
      color: white;
    }

    .btn-correct:hover {
      background-color: #43c653;
      transform: translateY(-2px);
    }

    .mastery-indicator {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      font-weight: 600;
      color: #555;
    }

    .mastery-bar {
      width: 120px;
      height: 8px;
      background-color: #e0e0e0;
      border-radius: 4px;
      overflow: hidden;
    }

    .mastery-fill {
      height: 100%;
      background: linear-gradient(90deg, #667eea, #764ba2);
      transition: width 0.5s ease;
    }
  `,
  animations: [
    trigger('flip', [
      state('front', style({ transform: 'rotateY(0deg)' })),
      state('back', style({ transform: 'rotateY(180deg)' })),
      transition('front <=> back', animate('300ms ease-out')),
    ]),
  ],
})
export class FlashcardComponent {
  @Input() card: Card | null = null;
  @Output() correct = new EventEmitter<void>();
  @Output() incorrect = new EventEmitter<void>();

  isFlipped = false;

  toggleFlip() {
    this.isFlipped = !this.isFlipped;
  }

  markCorrect() {
    this.isFlipped = false;
    this.correct.emit();
  }

  markIncorrect() {
    this.isFlipped = false;
    this.incorrect.emit();
  }
}
