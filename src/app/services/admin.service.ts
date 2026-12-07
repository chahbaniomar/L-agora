import { Injectable } from '@angular/core';
import { collection, doc, getDocs, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { toAccessState, UserRole } from './access.service';

export interface AppUser {
  id: string;
  prenom: string;
  nom: string;
  email: string;
  role: UserRole;
  active: boolean;
}

export type StatusFilter = 'all' | 'active' | 'disabled';

export function toAppUser(id: string, data: Record<string, unknown>): AppUser {
  return {
    id,
    prenom: (data['prenom'] as string) ?? '',
    nom: (data['nom'] as string) ?? '',
    email: (data['email'] as string) ?? '',
    ...toAccessState(data),
  };
}

/** Renvoie la raison pour laquelle le statut d'un compte ne peut pas être changé, ou null. */
export function getToggleBlockReason(target: AppUser, myUid: string): string | null {
  if (target.id === myUid) return 'Tu ne peux pas désactiver ton propre compte';
  return null;
}

/** Filtre la liste des utilisateurs par texte (nom, prénom, email) et par statut. */
export function filterUsers(users: AppUser[], term: string, status: StatusFilter): AppUser[] {
  const t = term.trim().toLowerCase();
  return users.filter((u) => {
    if (status === 'active' && !u.active) return false;
    if (status === 'disabled' && u.active) return false;
    if (!t) return true;
    return `${u.prenom} ${u.nom} ${u.email}`.toLowerCase().includes(t);
  });
}

@Injectable({ providedIn: 'root' })
export class AdminService {
  async listUsers(): Promise<AppUser[]> {
    const snap = await getDocs(collection(db, 'users'));
    return snap.docs
      .map((d) => toAppUser(d.id, d.data()))
      .sort((a, b) => `${a.prenom} ${a.nom}`.localeCompare(`${b.prenom} ${b.nom}`, 'fr'));
  }

  /**
   * Active ou désactive un compte. Le compte et ses données ne sont jamais supprimés :
   * seul le champ `active` change.
   */
  async setActive(uid: string, active: boolean): Promise<void> {
    await updateDoc(doc(db, 'users', uid), { active });
  }
}
