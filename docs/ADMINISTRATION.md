# Module d'administration — L'AGORA

Responsable : Sellini Eya (cahier des charges, §3.6 et §6.3).

## Fonctionnalités

| Fonction | Où |
| --- | --- |
| Ajouter / supprimer un film de la base de départ | `/admin` → onglet **Films** |
| Voir, rechercher et filtrer les utilisateurs | `/admin` → onglet **Utilisateurs** |
| Désactiver / réactiver un compte (sans le supprimer) | `/admin` → bouton **Désactiver / Activer** |
| Voir les films ajoutés côté utilisateur | Accueil, section « Ajoutés par l'équipe » → `/film/:id` |

## Règles métier

- Seul un compte **administrateur actif** accède à `/admin` (`adminGuard`).
- Un compte **désactivé** n'est jamais supprimé : seul `users/{uid}.active` passe à `false`.
  Ses données (profil, favoris) sont conservées.
- Un compte désactivé ne peut plus se connecter (`AuthService.login`), et s'il était déjà connecté il est
  déconnecté à la prochaine navigation (`authGuard` / `adminGuard`). Les règles Firestore coupent aussi
  l'accès aux données immédiatement.
- Un administrateur ne peut pas désactiver **son propre** compte.
- Validation d'un film (`services/film-validation.ts`) : titre (≤ 150 car.), résumé (10 à 2000 car.),
  année entière entre 1888 et année courante + 5, affiche = URL http(s) facultative, genres/acteurs
  facultatifs (séparés par des virgules, doublons retirés), pas de doublon titre + année.

## Données

`users/{uid}` : `nom`, `prenom`, `age`, `email`, `role` (`user` | `admin`), `active` (booléen), `photo`.

`films/{id}` : `titre`, `resume`, `annee`, `genres[]`, `acteurs[]`, `affiche`, `createdAt`.

## Organisation du code

| Fichier | Rôle |
| --- | --- |
| `services/access.service.ts` | Lit rôle + statut du compte connecté ; déconnecte un compte désactivé |
| `guards/auth.guard.ts`, `guards/admin.guard.ts` | Contrôle d'accès des routes |
| `services/admin.service.ts` | Liste des utilisateurs, changement de statut, filtres |
| `services/custom-films.service.ts` | Lecture / ajout / suppression des films Firestore |
| `services/film-validation.ts` | Validation pure (testée sans Firebase) |
| `pages/admin/` | Interface d'administration |
| `pages/custom-movie/` | Détails d'un film ajouté par l'admin |
| `firestore.rules` | Règles de sécurité Firestore |

## Créer le premier administrateur

L'application ne permet pas de se promouvoir admin (les règles l'interdisent). Une seule fois :

1. Créer un compte normalement via l'écran d'inscription.
2. Console Firebase → Firestore → `users` → document du compte → champ `role` = `admin`.

## Déployer les règles Firestore

```bash
npm install -g firebase-tools
firebase login
firebase deploy --only firestore:rules --project l-agora-3d410
```

Ou copier le contenu de `firestore.rules` dans Console Firebase → Firestore → Règles → **Publier**.
Tester d'abord l'inscription, la connexion, le profil, les favoris et le matching avec un compte normal.

## Limites connues et choix à valider en équipe

- Les films ajoutés par l'admin s'affichent dans le catalogue mais **ne peuvent pas être mis en favoris**
  ni entrer dans le matching : les favoris et le matching reposent sur des identifiants TMDB numériques
  (genres et acteurs par id), alors que ces films n'ont que des libellés texte. À arbitrer avec Omar.
- Le matching lit `users` : tout utilisateur actif peut donc lire le profil (dont l'email et l'âge) des autres.
  Une collection `publicProfiles` (nom, prénom, photo) serait plus sûre.
- Les règles Firestore n'ont pas pu être exécutées contre l'émulateur : à tester dans la console
  (onglet « Simulateur de règles ») avant publication.
