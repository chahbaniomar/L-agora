# L'Agora

Application mobile de découverte de films et de mise en relation d'utilisateurs aux goûts proches, construite avec **Ionic + Angular**, **Firebase** et l'API **TMDB**.

## Fonctionnalités

- Inscription, connexion, gestion de session et de rôles (utilisateur / administrateur)
- Profil avec photo (caméra ou galerie)
- Catalogue de films TMDB avec recherche et page de détails
- Favoris personnels liés au compte
- Matching entre utilisateurs (score pondéré, seuil de 75 %)
- Administration : ajout de films, activation et désactivation des comptes

## Prérequis

- [Node.js](https://nodejs.org) 24 LTS recommandé (Angular 22 exige `^22.22.3`, `^24.15.0` ou `>=26`)
- [Git](https://git-scm.com)
- Une clé API TMDB v3 gratuite (themoviedb.org → Paramètres → API)

## Installation

```bash
git clone https://github.com/chahbaniomar/L-agora.git
cd L-agora
npm install
```

Créer `src/environments/tmdb.config.ts` à partir de `tmdb.config.example.ts` et y mettre sa clé :

```ts
export const TMDB_API_KEY = 'VOTRE_CLE_TMDB_V3';
```

`tmdb.config.ts` est ignoré par Git. Ne jamais commiter une vraie clé, ni dans ce fichier ni dans le fichier `.example`.

## Lancer et tester

```bash
npm start            # http://localhost:4200
npm run build        # build de production
npm run test:unit    # tests unitaires
```

## Firebase

Le projet utilise Authentication et Cloud Firestore. Les règles de sécurité sont dans `firestore.rules` et doivent être publiées dans la console Firebase (Firestore → Règles).

Collections :

- `users/{uid}` : nom, prénom, âge, email, rôle, statut `active`, photo (image redimensionnée, stockée en base64)
- `users/{uid}/favorites/{movieId}` : film favori avec `genreIds` et `actorIds` (évite de rappeler TMDB à chaque comparaison)
- `films/{id}` : films ajoutés par l'administrateur

## Algorithme de matching

Fichier : `src/app/services/matching.ts`. Le score combine quatre critères pondérés :

| Critère | Poids | Calcul |
|---|---|---|
| Films favoris en commun | 30 % | Films communs ÷ taille de la plus petite liste |
| Genres | 30 % | Similarité cosinus des fréquences de genres |
| Acteurs | 25 % | Acteurs communs ÷ taille du plus petit ensemble d'acteurs |
| Années de sortie | 15 % | Similarité cosinus de la répartition par décennie |

`score = arrondi(100 × (0,30 × films + 0,30 × genres + 0,25 × acteurs + 0,15 × années))`

Deux utilisateurs sont **compatibles** si le score est **strictement supérieur à 75 %**.

- La comparaison ne repose pas uniquement sur les films identiques.
- Des utilisateurs qui n'ont que des genres et des années proches, sans film ni acteur en commun, ne dépassent pas environ 45 %.
- Une liste vide donne 0 %. Le score est symétrique (A vs B = B vs A).

| Cas testé | Score |
|---|---|
| Listes identiques | 100 % |
| 2 films sur 3 en commun, genres et acteurs proches | 86 % |
| Genres proches, aucun film en commun | 42 % |
| Goûts opposés | 12 % |

## Documentation et tests

- `docs/ADMINISTRATION.md` : module d'administration
- `docs/TESTS-FONCTIONNELS-ADMIN.md` : scénarios administration, rôles et comptes désactivés
- `docs/TESTS-CATALOGUE-FAVORIS-MATCHING.md` : scénarios catalogue, favoris et matching

## Organisation Git

Une branche par fonctionnalité (`feature/...`), intégrée par Pull Request. Branche principale : `main`.

## Notes techniques

L'application fonctionne sans zone.js (mode zoneless) : après une opération asynchrone qui modifie une variable affichée, appeler `this.cdr.markForCheck()`.

## Équipe

- Omar Chahbani : catalogue TMDB, détails, favoris, matching
- Ghada Zideni : authentification, profil, photo
- Eya Sellini : administration, rôles, tests fonctionnels