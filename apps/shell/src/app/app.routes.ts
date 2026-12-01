import { Routes } from '@angular/router';
import { loadRemoteModule } from '@angular-architects/native-federation';

import { authGuard } from './guards/auth.guard';
import { guestGuard } from './guards/guest.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'dashboard',
  },

  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/login/login').then((m) => m.Login),
    title: 'Login',
  },

  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadChildren: () => loadRemoteModule('dashboard', './Routes').then((m) => m.routes),
    title: 'Dashboard',
  },

  {
    path: 'billing',
    canActivate: [authGuard],
    loadChildren: () => loadRemoteModule('billing', './Routes').then((m) => m.routes),
    title: 'Billing',
  },

  {
    path: 'pricing',
    canActivate: [authGuard],
    loadChildren: () => loadRemoteModule('pricing', './Routes').then((m) => m.routes),
    title: 'Pricing',
  },

  {
    path: 'settings',
    canActivate: [authGuard],
    loadChildren: () => loadRemoteModule('settings', './Routes').then((m) => m.routes),
    title: 'Settings',
  },

  {
    path: '**',
    redirectTo: 'dashboard',
  },
];
