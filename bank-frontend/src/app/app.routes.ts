import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent)
  },
  {
    path: 'account/:id',
    loadComponent: () => import('./pages/account/account.component').then(m => m.AccountComponent)
  },
  {
    path: 'transaction/:id',
    loadComponent: () => import('./pages/transaction/transaction.component').then(m => m.TransactionComponent)
  },
  { path: '**', redirectTo: '' }
];
