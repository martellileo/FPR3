import type { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () => import('./login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'chamados',
    loadComponent: () => import('./chamados/chamados.page').then((m) => m.ChamadosPage),
  },
  {
    path: 'editar/:id',
    loadComponent: () => import('./editar/editar.page').then((m) => m.EditarPage),
  },
];
