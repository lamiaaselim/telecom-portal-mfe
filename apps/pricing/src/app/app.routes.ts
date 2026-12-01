import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/pricing/pricing').then((m) => m.Pricing),
  },
];
