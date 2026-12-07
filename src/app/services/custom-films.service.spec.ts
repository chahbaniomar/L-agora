import { toCustomFilm } from './custom-films.service';

describe('toCustomFilm', () => {
  it('convertit un document complet', () => {
    expect(
      toCustomFilm('abc', {
        titre: 'Inception', resume: 'R', annee: 2010,
        genres: ['Action'], acteurs: ['A'], affiche: 'https://x.tn/a.jpg',
      }),
    ).toEqual({
      id: 'abc', titre: 'Inception', resume: 'R', annee: 2010,
      genres: ['Action'], acteurs: ['A'], affiche: 'https://x.tn/a.jpg',
    });
  });

  it('applique des valeurs par défaut sur un document incomplet', () => {
    expect(toCustomFilm('x', {})).toEqual({
      id: 'x', titre: '', resume: '', annee: 0, genres: [], acteurs: [], affiche: '',
    });
  });
});
