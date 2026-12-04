export interface MatchMovie {
  id: number;
  year: number | null;
  genreIds: number[];
  actorIds: number[];
}

export const MATCH_THRESHOLD = 75;

export const WEIGHTS = { films: 0.3, genres: 0.3, actors: 0.25, years: 0.15 } as const;

export interface MatchBreakdown {
  films: number;
  genres: number;
  actors: number;
  years: number;
}

export interface MatchResult {
  score: number;
  isMatch: boolean;
  breakdown: MatchBreakdown;
}

// Shared items divided by the size of the smaller set (0 to 1)
function overlap(a: Set<number>, b: Set<number>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let common = 0;
  for (const x of a) if (b.has(x)) common++;
  return common / Math.min(a.size, b.size);
}

// Cosine similarity between two count vectors (0 to 1)
function cosine(a: Map<number, number>, b: Map<number, number>): number {
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (const [k, v] of a) {
    na += v * v;
    dot += v * (b.get(k) ?? 0);
  }
  for (const v of b.values()) nb += v * v;
  if (na === 0 || nb === 0) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

function countMap(values: number[]): Map<number, number> {
  const m = new Map<number, number>();
  for (const v of values) m.set(v, (m.get(v) ?? 0) + 1);
  return m;
}

export function computeMatch(a: MatchMovie[], b: MatchMovie[]): MatchResult {
  if (a.length === 0 || b.length === 0) {
    return { score: 0, isMatch: false, breakdown: { films: 0, genres: 0, actors: 0, years: 0 } };
  }

  const films = overlap(new Set(a.map((m) => m.id)), new Set(b.map((m) => m.id)));
  const genres = cosine(
    countMap(a.flatMap((m) => m.genreIds)),
    countMap(b.flatMap((m) => m.genreIds)),
  );
  const actors = overlap(
    new Set(a.flatMap((m) => m.actorIds)),
    new Set(b.flatMap((m) => m.actorIds)),
  );
  const decades = (list: MatchMovie[]) =>
    countMap(list.filter((m) => m.year !== null).map((m) => Math.floor((m.year as number) / 10)));
  const years = cosine(decades(a), decades(b));

  const raw =
    films * WEIGHTS.films +
    genres * WEIGHTS.genres +
    actors * WEIGHTS.actors +
    years * WEIGHTS.years;
  const score = Math.round(raw * 100);

  return { score, isMatch: score > MATCH_THRESHOLD, breakdown: { films, genres, actors, years } };
}