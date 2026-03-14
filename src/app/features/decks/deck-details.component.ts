import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { DeckService } from '../../core/services/deck.service';
import { combineLatest, switchMap, map, Observable } from 'rxjs';

interface DeckData {
  deck: any;
  cards: any[];
}

@Component({
  standalone: true,
  selector: 'app-deck-details',
  imports: [CommonModule, RouterModule],
  template: `
    <div class="deck-details-container">
      <button routerLink="/dashboard" class="btn-back">← Back to Decks</button>

      <ng-container *ngIf="deckData$ | async as data">
        <div class="deck-header">
          <h1>{{ data.deck?.title }}</h1>
          <div class="deck-status" [class]="'status-' + data.deck?.status">
            {{ data.deck?.status | titlecase }}
          </div>
        </div>

        <div class="deck-info">
          <div class="info-item">
            <span class="info-label">Cards</span>
            <span class="info-value">{{ data.cards.length }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Status</span>
            <span class="info-value">{{ data.deck?.status }}</span>
          </div>
        </div>

        <div class="action-section">
          <button
            *ngIf="data.deck?.status === 'ready'"
            (click)="startStudy(data.deck?.id)"
            class="btn btn-primary"
          >
            ▶ Start Studying
          </button>
          <p *ngIf="data.deck?.status !== 'ready'" class="status-message">
            <span *ngIf="data.deck?.status === 'pending'">⏳ Waiting to generate flashcards...</span>
            <span *ngIf="data.deck?.status === 'processing'">🔄 Generating flashcards with AI...</span>
            <span *ngIf="data.deck?.status === 'error'">❌ {{ data.deck?.errorMessage }}</span>
          </p>
        </div>

        <div class="cards-section" *ngIf="data.cards.length > 0">
          <h2>Flashcards ({{ data.cards.length }})</h2>
          <div class="cards-list">
            <div *ngFor="let card of data.cards; let i = index" class="card-preview">
              <div class="card-number">{{ i + 1 }}</div>
              <div class="card-content">
                <p class="card-question">Q: {{ card.question }}</p>
                <p class="card-answer">A: {{ card.answer }}</p>
              </div>
              <div class="card-mastery">
                <div class="mastery-stars">
                  <span *ngFor="let star of [1, 2, 3, 4, 5]" [class.filled]="star <= card.masteryLevel"
                    >★</span
                  >
                </div>
              </div>
            </div>
          </div>
        </div>
      </ng-container>

      <ng-container *ngIf="!(deckData$ | async)">
        <p>Loading deck...</p>
      </ng-container>
    </div>
  `,
  styles: `
    .deck-details-container {
      max-width: 800px;
      margin: 0 auto;
      padding: 2rem;
    }

    .btn-back {
      background: none;
      border: none;
      font-size: 1.1rem;
      cursor: pointer;
      color: #667eea;
      font-weight: 600;
      padding: 0.5rem 1rem;
      border-radius: 6px;
      transition: all 0.3s;
      margin-bottom: 1.5rem;
    }

    .btn-back:hover {
      background-color: #f0f0f0;
    }

    .deck-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 2rem;
      gap: 1rem;
    }

    h1 {
      font-size: 2rem;
      color: #333;
      margin: 0;
    }

    .deck-status {
      padding: 0.5rem 1rem;
      border-radius: 6px;
      font-size: 0.9rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .status-pending {
      background-color: #fff3cd;
      color: #856404;
    }

    .status-processing {
      background-color: #d1ecf1;
      color: #0c5460;
    }

    .status-ready {
      background-color: #d4edda;
      color: #155724;
    }

    .status-error {
      background-color: #f8d7da;
      color: #721c24;
    }

    .deck-info {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 1rem;
      margin-bottom: 2rem;
    }

    .info-item {
      padding: 1rem;
      background-color: #f8f9fa;
      border-radius: 8px;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .info-label {
      font-size: 0.85rem;
      color: #666;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .info-value {
      font-size: 1.5rem;
      font-weight: 700;
      color: #333;
    }

    .action-section {
      text-align: center;
      margin-bottom: 2rem;
      padding: 2rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 12px;
      color: white;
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
      background-color: white;
      color: #667eea;
      font-size: 1.1rem;
    }

    .btn-primary:hover {
      transform: scale(1.05);
      box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
    }

    .status-message {
      font-size: 1rem;
      margin: 0;
      opacity: 0.95;
    }

    .cards-section {
      margin-top: 3rem;
    }

    .cards-section h2 {
      font-size: 1.5rem;
      color: #333;
      margin-bottom: 1rem;
    }

    .cards-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .card-preview {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1rem;
      background-color: #f8f9fa;
      border-radius: 8px;
      border-left: 4px solid #667eea;
      transition: all 0.3s;
    }

    .card-preview:hover {
      background-color: #e9ecef;
      transform: translateX(4px);
    }

    .card-number {
      width: 32px;
      height: 32px;
      background: linear-gradient(135deg, #667eea, #764ba2);
      color: white;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      flex-shrink: 0;
    }

    .card-content {
      flex: 1;
    }

    .card-question,
    .card-answer {
      margin: 0.25rem 0;
      font-size: 0.95rem;
    }

    .card-question {
      font-weight: 600;
      color: #333;
    }

    .card-answer {
      color: #666;
      font-size: 0.9rem;
    }

    .card-mastery {
      display: flex;
      align-items: center;
    }

    .mastery-stars {
      font-size: 1.2rem;
      color: #ddd;
      letter-spacing: 0.25rem;
    }

    .mastery-stars .filled {
      color: #ffc107;
    }
  `,
})
export class DeckDetailsComponent implements OnInit {
  private readonly deckService = inject(DeckService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  private deckId$ = this.route.params.pipe(map(p => p['deckId']));

  deckData$: Observable<DeckData> = this.deckId$.pipe(
    switchMap(deckId =>
      combineLatest([this.deckService.deck$(deckId), this.deckService.cards$(deckId)]).pipe(
        map(([deck, cards]) => ({
          deck,
          cards: cards || [],
        })),
      ),
    ),
  );

  ngOnInit() {}

  startStudy(deckId: string | undefined) {
    if (deckId) {
      this.router.navigate(['/study', deckId]);
    }
  }
}
