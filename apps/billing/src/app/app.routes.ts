import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/billing/billing').then((m) => m.Billing),
  },
];
