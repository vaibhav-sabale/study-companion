import { Routes } from '@angular/router';
import { NewDeckComponent } from './new-deck.component';
import { DeckDetailsComponent } from './deck-details.component';
import { authGuard } from '../../core/auth/auth.guard';

export const DECK_ROUTES: Routes = [
  {
    path: 'new',
    component: NewDeckComponent,
    canActivate: [authGuard],
  },
  {
    path: ':deckId',
    component: DeckDetailsComponent,
    canActivate: [authGuard],
  },
];

