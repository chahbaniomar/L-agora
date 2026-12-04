import { Injectable, inject } from '@angular/core';
import { collection, deleteDoc, doc, getDoc, getDocs, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { AuthService } from './auth.service';
import { MovieDetails } from './tmdb.service';

export interface FavoriteMovie {
  id: number;
  title: string;
  posterUrl: string | null;
  year: number | null;
  voteAverage: number;
  genreIds: number[];
  actorIds: number[];
  addedAt: number;
}

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private auth = inject(AuthService);

  private async favCollection() {
    const user = await this.auth.getCurrentUser();
    if (!user) throw new Error('Utilisateur non connecté');
    return { user, col: collection(db, 'users', user.uid, 'favorites') };
  }

  async isFavorite(movieId: number): Promise<boolean> {
    const { user } = await this.favCollection();
    const snap = await getDoc(doc(db, 'users', user.uid, 'favorites', String(movieId)));
    return snap.exists();
  }

  async add(movie: MovieDetails): Promise<void> {
    const { user } = await this.favCollection();
    const fav: FavoriteMovie = {
      id: movie.id,
      title: movie.title,
      posterUrl: movie.posterUrl,
      year: movie.year,
      voteAverage: movie.voteAverage,
      genreIds: movie.genres.map((g) => g.id),
      actorIds: movie.cast.map((a) => a.id),
      addedAt: Date.now(),
    };
    await setDoc(doc(db, 'users', user.uid, 'favorites', String(movie.id)), fav);
  }

  async remove(movieId: number): Promise<void> {
    const { user } = await this.favCollection();
    await deleteDoc(doc(db, 'users', user.uid, 'favorites', String(movieId)));
  }

  async getAll(): Promise<FavoriteMovie[]> {
    const { col } = await this.favCollection();
    const snap = await getDocs(col);
    return snap.docs
      .map((d) => d.data() as FavoriteMovie)
      .sort((a, b) => b.addedAt - a.addedAt);
  }
}