/** Valeurs saisies dans le formulaire d'ajout de film (côté administration). */
export interface FilmFormValue {
  titre: string;
  resume: string;
  annee: number | string | null;
  genres: string;
  acteurs: string;
  affiche: string;
}

/** Film prêt à être enregistré dans Firestore. */
export interface FilmData {
  titre: string;
  resume: string;
  annee: number;
  genres: string[];
  acteurs: string[];
  affiche: string;
}

export type FilmErrors = Partial<Record<keyof FilmFormValue, string>>;

export interface FilmValidation {
  valid: boolean;
  errors: FilmErrors;
  data: FilmData | null;
}

export const FIRST_FILM_YEAR = 1888;
const TITLE_MAX = 150;
const RESUME_MIN = 10;
const RESUME_MAX = 2000;

/** « a, b , A,, c » → ['a', 'b', 'c'] (sans doublons, insensible à la casse). */
export function splitList(value: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of (value ?? '').split(',')) {
    const item = part.trim();
    const key = item.toLowerCase();
    if (item && !seen.has(key)) {
      seen.add(key);
      out.push(item);
    }
  }
  return out;
}

export function isHttpUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Valide la saisie d'un film.
 * @param existing films déjà présents, pour refuser un doublon (même titre et même année)
 * @param currentYear injectable pour rendre les tests déterministes
 */
export function validateFilm(
  value: FilmFormValue,
  existing: { titre: string; annee: number }[] = [],
  currentYear = new Date().getFullYear(),
): FilmValidation {
  const errors: FilmErrors = {};

  const titre = (value.titre ?? '').trim();
  if (!titre) errors.titre = 'Le titre est obligatoire';
  else if (titre.length > TITLE_MAX) errors.titre = `Le titre ne doit pas dépasser ${TITLE_MAX} caractères`;

  const resume = (value.resume ?? '').trim();
  if (!resume) errors.resume = 'Le résumé est obligatoire';
  else if (resume.length < RESUME_MIN) errors.resume = `Le résumé doit contenir au moins ${RESUME_MIN} caractères`;
  else if (resume.length > RESUME_MAX) errors.resume = `Le résumé ne doit pas dépasser ${RESUME_MAX} caractères`;

  const rawYear = value.annee;
  const annee = rawYear === null || rawYear === '' ? NaN : Number(rawYear);
  const maxYear = currentYear + 5;
  if (Number.isNaN(annee)) errors.annee = 'L\'année de sortie est obligatoire';
  else if (!Number.isInteger(annee)) errors.annee = 'L\'année doit être un nombre entier';
  else if (annee < FIRST_FILM_YEAR || annee > maxYear) {
    errors.annee = `L'année doit être comprise entre ${FIRST_FILM_YEAR} et ${maxYear}`;
  }

  const affiche = (value.affiche ?? '').trim();
  if (affiche && !isHttpUrl(affiche)) errors.affiche = 'Le lien de l\'affiche doit commencer par http:// ou https://';

  if (!errors.titre && !errors.annee) {
    const duplicate = existing.some(
      (f) => f.titre.trim().toLowerCase() === titre.toLowerCase() && f.annee === annee,
    );
    if (duplicate) errors.titre = 'Ce film (même titre et même année) existe déjà';
  }

  if (Object.keys(errors).length > 0) return { valid: false, errors, data: null };

  return {
    valid: true,
    errors,
    data: {
      titre,
      resume,
      annee,
      genres: splitList(value.genres),
      acteurs: splitList(value.acteurs),
      affiche,
    },
  };
}
