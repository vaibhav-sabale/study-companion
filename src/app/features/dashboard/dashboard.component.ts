import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DeckService, Deck } from '../../core/services/deck.service';
import { UserService } from '../../core/services/user.service';
import { Auth, signOut } from '@angular/fire/auth';

@Component({
  standalone: true,
  selector: 'app-dashboard',
  imports: [CommonModule, RouterModule],
  template: `
    <div class="dashboard-container">
      <div class="dashboard-header">
        <div>
          <h1>Welcome Back!</h1>
          <ng-container *ngIf="userService.profile$ | async as profile">
            <p class="user-greeting">{{ profile?.displayName || profile?.email }}</p>
          </ng-container>
        </div>
        <button (click)="logout()" class="btn-logout">Logout</button>
      </div>

      <div class="action-bar">
        <button routerLink="/decks/new" class="btn btn-primary">+ Create New Deck</button>
      </div>

      <ng-container *ngIf="decks$ | async as decks; else loading">
        <div *ngIf="!decks.length" class="empty-state">
          <h2>📚 No Decks Yet</h2>
          <p>Create your first study deck by clicking the button above!</p>
        </div>

        <div *ngIf="decks.length" class="decks-grid">
          <div *ngFor="let deck of decks" [routerLink]="['/decks', deck.id]" class="deck-card">
            <div class="deck-card-header">
              <h3>{{ deck.title }}</h3>
              <span class="deck-status" [class]="'status-' + deck.status">
                {{ deck.status | titlecase }}
              </span>
            </div>

            <div class="deck-card-body">
              <p class="deck-created">Created: {{ deck.createdAt.toDate() | date : 'short' }}</p>
              <div class="deck-action">
                <span *ngIf="deck.status === 'ready'" class="action-hint">
                  👉 Click to view & study
                </span>
                <span *ngIf="deck.status === 'processing'" class="action-hint">
                  ⏳ Generating...
                </span>
                <span *ngIf="deck.status === 'pending'" class="action-hint">
                  ⏳ Waiting...
                </span>
                <span *ngIf="deck.status === 'error'" class="action-hint">
                  ❌ Error: {{ deck.errorMessage }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </ng-container>

      <ng-template #loading>
        <div class="loading-state">
          <p>Loading your decks...</p>
        </div>
      </ng-template>
    </div>
  `,
  styles: `
    .dashboard-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 2rem;
    }

    .dashboard-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
      padding-bottom: 1.5rem;
      border-bottom: 2px solid #e0e0e0;
    }

    h1 {
      font-size: 2.5rem;
      color: #333;
      margin: 0 0 0.5rem 0;
    }

    .user-greeting {
      color: #666;
      font-size: 1.1rem;
      margin: 0;
    }

    .btn-logout {
      background-color: #ff6b6b;
      color: white;
      border: none;
      padding: 0.75rem 1.5rem;
      border-radius: 8px;
      font-size: 0.95rem;
      cursor: pointer;
      transition: all 0.3s;
    }

    .btn-logout:hover {
      background-color: #ee5a52;
      transform: translateY(-2px);
    }

    .action-bar {
      margin-bottom: 2rem;
    }

    .btn {
      padding: 0.75rem 1.5rem;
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
      box-shadow: 0 8px 16px rgba(102, 126, 234, 0.3);
    }

    .empty-state {
      text-align: center;
      padding: 3rem 2rem;
      background-color: #f8f9fa;
      border-radius: 12px;
      border: 2px dashed #e0e0e0;
    }

    .empty-state h2 {
      font-size: 1.8rem;
      color: #333;
      margin: 0 0 1rem 0;
    }

    .empty-state p {
      color: #666;
      font-size: 1rem;
      margin: 0;
    }

    .loading-state {
      text-align: center;
      padding: 3rem;
      color: #666;
    }

    .decks-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 1.5rem;
    }

    .deck-card {
      background: white;
      border-radius: 12px;
      border: 2px solid #e0e0e0;
      padding: 1.5rem;
      cursor: pointer;
      transition: all 0.3s;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
    }

    .deck-card:hover {
      border-color: #667eea;
      transform: translateY(-4px);
      box-shadow: 0 8px 16px rgba(102, 126, 234, 0.2);
    }

    .deck-card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 1rem;
      margin-bottom: 1rem;
    }

    .deck-card-header h3 {
      font-size: 1.3rem;
      color: #333;
      margin: 0;
      flex: 1;
    }

    .deck-status {
      padding: 0.4rem 0.8rem;
      border-radius: 6px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      white-space: nowrap;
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

    .deck-card-body {
      margin-top: 1rem;
    }

    .deck-created {
      font-size: 0.85rem;
      color: #999;
      margin: 0 0 1rem 0;
    }

    .deck-action {
      padding-top: 1rem;
      border-top: 1px solid #e0e0e0;
    }

    .action-hint {
      font-size: 0.95rem;
      color: #667eea;
      font-weight: 600;
    }
  `,
})
export class DashboardComponent {
  private readonly deckService = inject(DeckService);
  readonly userService = inject(UserService);
  private readonly auth = inject(Auth);

  readonly decks$ = this.deckService.decksForCurrentUser$();

  async logout() {
    await signOut(this.auth);
  }
}


