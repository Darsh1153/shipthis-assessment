import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'titles',
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/register/register.component').then((m) => m.RegisterComponent),
  },
  {
    path: 'titles',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/titles/titles.component').then((m) => m.TitlesComponent),
  },
  {
    path: 'titles/:showId',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/title-detail/title-detail.component').then((m) => m.TitleDetailComponent),
  },
  {
    path: '**',
    redirectTo: 'titles',
  },
];
