import { computeMatch, MatchMovie, MATCH_THRESHOLD } from './matching';
declare function describe(description: string, specDefinitions: () => void): void;
declare function it(description: string, assertions: () => void): void;
declare function expect(actual: unknown): any;

const movie = (id: number, year: number, genreIds: number[], actorIds: number[]): MatchMovie => ({
  id,
  year,
  genreIds,
  actorIds,
});

const ironMan = movie(1, 2008, [28, 12, 878], [10, 11, 12, 13, 14]);
const avengers = movie(2, 2012, [28, 12, 878], [10, 11, 12, 15, 16]);
const thor = movie(3, 2011, [28, 14], [10, 17, 18]);
const notebook = movie(4, 2004, [10749, 18], [20, 21, 22]);
const titanic = movie(5, 1997, [10749, 18], [23, 24, 25]);
const laLaLand = movie(6, 2016, [10749, 35, 10402], [26, 27, 28]);

const fan = [ironMan, avengers, thor];

describe('computeMatch', () => {
  it('uses a threshold of 75%', () => {
    expect(MATCH_THRESHOLD).toBe(75);
  });

  it('gives 100% and a match for identical lists', () => {
    const r = computeMatch(fan, [...fan]);
    expect(r.score).toBe(100);
    expect(r.isMatch).toBe(true);
  });

  it('matches users who share most films, genres and actors', () => {
    const other = [ironMan, avengers, movie(8, 2013, [28, 878], [10, 11, 40])];
    const r = computeMatch(fan, other);
    expect(r.score).toBeGreaterThan(75);
    expect(r.isMatch).toBe(true);
  });

  it('does not match users with similar genres but no film in common', () => {
    const other = [movie(9, 2010, [28, 12, 878], [50, 51]), movie(10, 2014, [28, 878], [52, 53])];
    const r = computeMatch(fan, other);
    expect(r.score).toBeGreaterThan(30);
    expect(r.score).toBeLessThanOrEqual(75);
    expect(r.isMatch).toBe(false);
  });

  it('gives a low score for opposite tastes', () => {
    const r = computeMatch(fan, [notebook, titanic, laLaLand]);
    expect(r.score).toBeLessThan(25);
    expect(r.isMatch).toBe(false);
  });

  it('returns 0 when one list is empty', () => {
    expect(computeMatch(fan, []).score).toBe(0);
    expect(computeMatch([], fan).score).toBe(0);
  });

  it('is symmetric', () => {
    const other = [ironMan, notebook];
    expect(computeMatch(fan, other).score).toBe(computeMatch(other, fan).score);
  });
});