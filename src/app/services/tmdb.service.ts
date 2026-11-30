import { Injectable } from '@angular/core';
import { TMDB_API_KEY } from '../../environments/tmdb.config';

export interface MovieSummary {
  id: number;
  title: string;
  overview: string;
  posterUrl: string | null;
  year: number | null;
  genreIds: number[];
  voteAverage: number;
}

export interface Genre {
  id: number;
  name: string;
}

export interface Actor {
  id: number;
  name: string;
  character: string;
}

export interface MovieDetails extends Omit<MovieSummary, 'genreIds'> {
  genres: Genre[];
  cast: Actor[];
  releaseDate: string;
}

@Injectable({ providedIn: 'root' })
export class TmdbService {
  private readonly base = 'https://api.themoviedb.org/3';
  private readonly imgBase = 'https://image.tmdb.org/t/p/w500';

  private async get<T>(path: string, params: Record<string, string> = {}): Promise<T> {
    const url = new URL(this.base + path);
    url.searchParams.set('api_key', TMDB_API_KEY);
    url.searchParams.set('language', 'fr-FR');
    Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

    const res = await fetch(url.toString());
    if (!res.ok) throw new Error(`TMDB error ${res.status}`);
    return res.json() as Promise<T>;
  }

  private toSummary(m: any): MovieSummary {
    return {
      id: m.id,
      title: m.title,
      overview: m.overview ?? '',
      posterUrl: m.poster_path ? this.imgBase + m.poster_path : null,
      year: m.release_date ? Number(m.release_date.slice(0, 4)) : null,
      genreIds: m.genre_ids ?? [],
      voteAverage: m.vote_average ?? 0,
    };
  }

  async getPopular(page = 1): Promise<MovieSummary[]> {
    const data = await this.get<any>('/movie/popular', { page: String(page) });
    return data.results.map((m: any) => this.toSummary(m));
  }

  async search(query: string, page = 1): Promise<MovieSummary[]> {
    const data = await this.get<any>('/search/movie', { query, page: String(page) });
    return data.results.map((m: any) => this.toSummary(m));
  }

  async getGenres(): Promise<Genre[]> {
    const data = await this.get<any>('/genre/movie/list');
    return data.genres;
  }

  async getDetails(id: number): Promise<MovieDetails> {
    const m = await this.get<any>(`/movie/${id}`, { append_to_response: 'credits' });
    return {
      id: m.id,
      title: m.title,
      overview: m.overview ?? '',
      posterUrl: m.poster_path ? this.imgBase + m.poster_path : null,
      year: m.release_date ? Number(m.release_date.slice(0, 4)) : null,
      releaseDate: m.release_date ?? '',
      voteAverage: m.vote_average ?? 0,
      genres: m.genres ?? [],
      cast: (m.credits?.cast ?? []).slice(0, 10).map((a: any) => ({
        id: a.id,
        name: a.name,
        character: a.character,
      })),
    };
  }
}