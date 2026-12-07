import { Injectable } from '@angular/core';
import {
  addDoc, collection, deleteDoc, doc, getDoc, getDocs, orderBy, query, serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase';
import { FilmData } from './film-validation';

/** Film ajouté par un administrateur (collection Firestore `films`). */
export interface CustomFilm extends FilmData {
  id: string;
}

export function toCustomFilm(id: string, data: Record<string, unknown>): CustomFilm {
  return {
    id,
    titre: (data['titre'] as string) ?? '',
    resume: (data['resume'] as string) ?? '',
    annee: Number(data['annee']) || 0,
    genres: Array.isArray(data['genres']) ? (data['genres'] as string[]) : [],
    acteurs: Array.isArray(data['acteurs']) ? (data['acteurs'] as string[]) : [],
    affiche: (data['affiche'] as string) ?? '',
  };
}

@Injectable({ providedIn: 'root' })
export class CustomFilmsService {
  async list(): Promise<CustomFilm[]> {
    const snap = await getDocs(query(collection(db, 'films'), orderBy('createdAt', 'desc')));
    return snap.docs.map((d) => toCustomFilm(d.id, d.data()));
  }

  async get(id: string): Promise<CustomFilm | null> {
    const snap = await getDoc(doc(db, 'films', id));
    return snap.exists() ? toCustomFilm(snap.id, snap.data()) : null;
  }

  /** Les données doivent avoir été validées par `validateFilm` avant l'appel. */
  async add(film: FilmData): Promise<void> {
    await addDoc(collection(db, 'films'), { ...film, createdAt: serverTimestamp() });
  }

  async remove(id: string): Promise<void> {
    await deleteDoc(doc(db, 'films', id));
  }
}
