import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'auth',
    loadChildren: () => import('./features/auth/auth.routes').then(m => m.AUTH_ROUTES),
  },
  {
    path: 'decks',
    loadChildren: () =>
      import('./features/decks/decks.routes').then(m => m.DECK_ROUTES),
  },
  {
    path: 'study',
    loadChildren: () =>
      import('./features/study/study.routes').then(m => m.STUDY_ROUTES),
  },
  {
    path: '',
    loadChildren: () =>
      import('./features/dashboard/dashboard.routes').then(m => m.DASHBOARD_ROUTES),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
