import { Injectable, inject } from '@angular/core';
import { ToastController } from '@ionic/angular';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { AuthService } from './auth.service';

export type UserRole = 'user' | 'admin';

export interface AccessState {
  role: UserRole;
  active: boolean;
}

export interface CurrentAccess extends AccessState {
  loggedIn: boolean;
}

/**
 * Transforme le document `users/{uid}` en état d'accès.
 * Un compte est actif tant que `active` n'est pas explicitement `false`
 * (les comptes créés avant l'ajout du champ restent donc utilisables).
 * Tout rôle différent de `admin` est traité comme `user`.
 */
export function toAccessState(data: Record<string, unknown> | undefined): AccessState {
  return {
    role: data?.['role'] === 'admin' ? 'admin' : 'user',
    active: data?.['active'] !== false,
  };
}

@Injectable({ providedIn: 'root' })
export class AccessService {
  private auth = inject(AuthService);
  private toast = inject(ToastController);

  /** Lit le rôle et le statut du compte connecté depuis Firestore. */
  async getAccess(): Promise<CurrentAccess> {
    const user = await this.auth.getCurrentUser();
    if (!user) return { loggedIn: false, role: 'user', active: false };

    const snap = await getDoc(doc(db, 'users', user.uid));
    return { loggedIn: true, ...toAccessState(snap.exists() ? snap.data() : undefined) };
  }

  /** Déconnecte un compte désactivé et prévient l'utilisateur. */
  async blockDisabledAccount(): Promise<void> {
    await this.auth.logout();
    const t = await this.toast.create({
      message: 'Ce compte a été désactivé',
      duration: 2500,
      color: 'danger',
    });
    await t.present();
  }
}
