import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OfflineService } from '../core/services/offline.service';

@Component({
  standalone: true,
  selector: 'app-offline-banner',
  imports: [CommonModule],
  template: `
    <div *ngIf="(isOnline$ | async) === false" class="offline-banner">
      <div class="offline-content">
        <span class="offline-icon">📡</span>
        <span class="offline-message">You're offline - working with cached data</span>
      </div>
    </div>
  `,
  styles: `
    .offline-banner {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      background-color: #ff9800;
      color: white;
      padding: 0.75rem;
      text-align: center;
      z-index: 100;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
    }

    .offline-content {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
      font-weight: 600;
      font-size: 0.95rem;
    }

    .offline-icon {
      font-size: 1.2rem;
    }
  `,
})
export class OfflineBannerComponent {
  private readonly offlineService = inject(OfflineService);

  readonly isOnline$ = this.offlineService.getOnlineStatus();
}
