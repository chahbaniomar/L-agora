import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { adminGuard } from './guards/admin.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/register/register.page').then((m) => m.RegisterPage),
  },
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
    canActivate: [authGuard],
  },
  {
    path: 'profile',
    loadComponent: () => import('./pages/profile/profile.page').then((m) => m.ProfilePage),
    canActivate: [authGuard],
  },
    {
    path: 'movie/:id',
    loadComponent: () =>
      import('./pages/movie-details/movie-details.page').then((m) => m.MovieDetailsPage),
    canActivate: [authGuard],
  },
    {
    path: 'favorites',
    loadComponent: () =>
      import('./pages/favorites/favorites.page').then((m) => m.FavoritesPage),
    canActivate: [authGuard],
  },
    {
    path: 'matching',
    loadComponent: () =>
      import('./pages/matching/matching.page').then((m) => m.MatchingPage),
    canActivate: [authGuard],
  },
  {
    path: 'film/:id',
    loadComponent: () =>
      import('./pages/custom-movie/custom-movie.page').then((m) => m.CustomMoviePage),
    canActivate: [authGuard],
  },
  {
    path: 'admin',
    loadComponent: () => import('./pages/admin/admin.page').then((m) => m.AdminPage),
    canActivate: [adminGuard],
  },
];