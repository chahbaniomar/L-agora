import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AccessService, CurrentAccess } from '../services/access.service';

/**
 * Réservé aux utilisateurs connectés ET actifs.
 * Un compte désactivé pendant sa session est déconnecté dès la prochaine navigation.
 */
export const authGuard: CanActivateFn = async () => {
  const access = inject(AccessService);
  const router = inject(Router);

  let state: CurrentAccess;
  try {
    state = await access.getAccess();
  } catch (e) {
    // Statut illisible (réseau) : on laisse passer, les règles Firestore protègent les données.
    console.error(e);
    return true;
  }

  if (!state.loggedIn) return router.createUrlTree(['/login']);

  if (!state.active) {
    await access.blockDisabledAccount();
    return router.createUrlTree(['/login']);
  }

  return true;
};
