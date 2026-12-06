import { Injectable, inject } from '@angular/core';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { AuthService } from './auth.service';
import { FavoriteMovie, FavoritesService } from './favorites.service';
import { computeMatch, MatchResult } from './matching';

export interface UserMatch {
  uid: string;
  prenom: string;
  nom: string;
  photo: string;
  favoritesCount: number;
  result: MatchResult;
}

@Injectable({ providedIn: 'root' })
export class MatchingService {
  private auth = inject(AuthService);
  private favorites = inject(FavoritesService);

  async getMatches(): Promise<{ myCount: number; matches: UserMatch[] }> {
    const me = await this.auth.getCurrentUser();
    if (!me) throw new Error('Utilisateur non connecté');

    const mine = await this.favorites.getAll();
    if (mine.length === 0) return { myCount: 0, matches: [] };

    const usersSnap = await getDocs(collection(db, 'users'));
    const others = usersSnap.docs.filter(
      (d) => d.id !== me.uid && d.data()['active'] !== false,
    );

    const results = await Promise.all(
      others.map(async (u): Promise<UserMatch | null> => {
        const favSnap = await getDocs(collection(db, 'users', u.id, 'favorites'));
        const theirs = favSnap.docs.map((d) => d.data() as FavoriteMovie);
        if (theirs.length === 0) return null;

        const data = u.data();
        return {
          uid: u.id,
          prenom: data['prenom'] ?? '',
          nom: data['nom'] ?? '',
          photo: data['photo'] ?? '',
          favoritesCount: theirs.length,
          result: computeMatch(mine, theirs),
        };
      }),
    );

    const matches = results
      .filter((m): m is UserMatch => m !== null)
      .sort((a, b) => b.result.score - a.result.score);

    return { myCount: mine.length, matches };
  }
}