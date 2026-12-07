import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AccessService, CurrentAccess } from '../services/access.service';

/**
 * Réservé aux administrateurs actifs.
 * - non connecté          → /login
 * - compte désactivé      → déconnexion + /login
 * - utilisateur standard  → /home
 * En cas de doute (statut illisible), l'accès est refusé.
 */
export const adminGuard: CanActivateFn = async () => {
  const access = inject(AccessService);
  const router = inject(Router);

  let state: CurrentAccess;
  try {
    state = await access.getAccess();
  } catch (e) {
    console.error(e);
    return router.createUrlTree(['/home']);
  }

  if (!state.loggedIn) return router.createUrlTree(['/login']);

  if (!state.active) {
    await access.blockDisabledAccount();
    return router.createUrlTree(['/login']);
  }

  return state.role === 'admin' ? true : router.createUrlTree(['/home']);
};
