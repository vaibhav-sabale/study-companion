import { Routes } from '@angular/router';
import { StudySessionComponent } from './study-session.component';
import { authGuard } from '../../core/auth/auth.guard';

export const STUDY_ROUTES: Routes = [
  {
    path: ':deckId',
    component: StudySessionComponent,
    canActivate: [authGuard],
  },
];
