import { FilmFormValue, isHttpUrl, splitList, validateFilm } from './film-validation';

const valid: FilmFormValue = {
  titre: 'Inception',
  resume: 'Un voleur infiltre les rêves des autres.',
  annee: 2010,
  genres: 'Science-fiction, Action',
  acteurs: 'Leonardo DiCaprio, Elliot Page',
  affiche: 'https://exemple.tn/inception.jpg',
};

describe('splitList', () => {
  it('nettoie les espaces, les vides et les doublons', () => {
    expect(splitList(' Action, action ,, Drame ,')).toEqual(['Action', 'Drame']);
  });

  it('renvoie une liste vide pour une chaîne vide', () => {
    expect(splitList('')).toEqual([]);
  });
});

describe('isHttpUrl', () => {
  it('accepte http et https, refuse le reste', () => {
    expect(isHttpUrl('https://a.tn/x.jpg')).toBe(true);
    expect(isHttpUrl('http://a.tn')).toBe(true);
    expect(isHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isHttpUrl('pas un lien')).toBe(false);
  });
});

describe('validateFilm', () => {
  it('accepte une saisie complète et normalise les données', () => {
    const r = validateFilm({ ...valid, titre: '  Inception  ' }, [], 2026);
    expect(r.valid).toBe(true);
    expect(r.data).toEqual({
      titre: 'Inception',
      resume: 'Un voleur infiltre les rêves des autres.',
      annee: 2010,
      genres: ['Science-fiction', 'Action'],
      acteurs: ['Leonardo DiCaprio', 'Elliot Page'],
      affiche: 'https://exemple.tn/inception.jpg',
    });
  });

  it('exige titre, résumé et année', () => {
    const r = validateFilm({ titre: ' ', resume: '', annee: null, genres: '', acteurs: '', affiche: '' }, [], 2026);
    expect(r.valid).toBe(false);
    expect(Object.keys(r.errors).sort()).toEqual(['annee', 'resume', 'titre']);
    expect(r.data).toBeNull();
  });

  it('genres, acteurs et affiche sont facultatifs', () => {
    const r = validateFilm({ ...valid, genres: '', acteurs: '', affiche: '' }, [], 2026);
    expect(r.valid).toBe(true);
    expect(r.data?.genres).toEqual([]);
  });

  it('refuse un résumé trop court', () => {
    expect(validateFilm({ ...valid, resume: 'court' }, [], 2026).errors.resume).toBeDefined();
  });

  it('refuse une année hors limites ou non entière', () => {
    expect(validateFilm({ ...valid, annee: 1700 }, [], 2026).errors.annee).toBeDefined();
    expect(validateFilm({ ...valid, annee: 2032 }, [], 2026).errors.annee).toBeDefined();
    expect(validateFilm({ ...valid, annee: 2010.5 }, [], 2026).errors.annee).toBeDefined();
    expect(validateFilm({ ...valid, annee: 2031 }, [], 2026).valid).toBe(true);
  });

  it('accepte une année saisie sous forme de texte (champ numérique Ionic)', () => {
    expect(validateFilm({ ...valid, annee: '2010' }, [], 2026).data?.annee).toBe(2010);
  });

  it('refuse un lien d\'affiche invalide', () => {
    expect(validateFilm({ ...valid, affiche: 'ftp://x' }, [], 2026).errors.affiche).toBeDefined();
  });

  it('refuse un doublon titre + année, sans tenir compte de la casse', () => {
    const r = validateFilm({ ...valid, titre: 'INCEPTION' }, [{ titre: 'Inception', annee: 2010 }], 2026);
    expect(r.errors.titre).toContain('existe déjà');
  });

  it('autorise le même titre pour une autre année', () => {
    const r = validateFilm(valid, [{ titre: 'Inception', annee: 1999 }], 2026);
    expect(r.valid).toBe(true);
  });
});
