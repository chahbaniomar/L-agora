# Tests fonctionnels — administration, rôles et comptes désactivés

Légende : **Auto** = couvert par un test unitaire (`npm run test:unit`). **Manuel** = à exécuter dans
l'application connectée à Firebase ; la colonne *Résultat* est à remplir par l'équipe (OK / KO + remarque).

Comptes de test : `admin@test` (role `admin`), `user1@test` (role `user`), `user2@test` (role `user`).

| ID | Rôle | Scénario | Résultat attendu | Auto | Manuel | Résultat |
| --- | --- | --- | --- | --- | --- | --- |
| A1 | Visiteur | Ouvrir `/admin` sans être connecté | Redirection vers `/login` | `guards.spec` | oui | |
| A2 | User | Se connecter avec `user1`, ouvrir `/admin` | Redirection vers `/home`, pas de bouton « Administration » | `guards.spec` | oui | |
| A3 | Admin | Se connecter avec `admin`, ouvrir `/admin` | Page d'administration affichée | `guards.spec` | oui | |
| B1 | Admin | Désactiver `user1` (confirmer) | Badge « Désactivé », toast « Compte désactivé », compte toujours listé | `admin.page.spec` | oui | |
| B2 | Admin | Désactiver `user1` puis **Annuler** la confirmation | Aucun changement | `admin.page.spec` | oui | |
| B3 | Admin | Tenter de désactiver son propre compte | Bouton inactif ; message d'avertissement | `admin.page.spec` | oui | |
| B4 | Admin | Réactiver `user1` | Badge « Actif », pas de confirmation demandée | `admin.page.spec` | oui | |
| B5 | Admin | Filtre « Désactivés » + recherche par nom/email | Liste filtrée correctement | `admin.service.spec` | oui | |
| C1 | User désactivé | Se connecter avec `user1` désactivé | Refus, message « Ce compte a été désactivé » | — | oui | |
| C2 | User connecté | Pendant que `user1` est connecté, l'admin le désactive ; `user1` change de page | Déconnexion + retour `/login` + message | `guards.spec` | oui | |
| C3 | User désactivé | Après B1, vérifier dans la console Firestore que `users/{uid}` et `favorites` existent encore | Données conservées | — | oui | |
| C4 | User désactivé | Réactivé (B4), se reconnecter | Connexion OK, favoris retrouvés | — | oui | |
| D1 | Admin | Ajouter un film valide | Toast « Film ajouté », film listé, visible sur l'accueil (section « Ajoutés par l'équipe ») | `admin.page.spec` | oui | |
| D2 | Admin | Ajouter un film sans titre / résumé / année | Messages d'erreur sous chaque champ, rien d'enregistré | `film-validation.spec` | oui | |
| D3 | Admin | Année `1700`, année `2100`, affiche `pas-un-lien` | Erreurs de validation explicites | `film-validation.spec` | oui | |
| D4 | Admin | Ajouter deux fois le même titre + même année | Refus « existe déjà » | `film-validation.spec` | oui | |
| D5 | Admin | Supprimer un film (confirmer) | Film retiré de la liste et de l'accueil | `admin.page.spec` | oui | |
| D6 | User | Ouvrir un film ajouté depuis l'accueil | Page `/film/:id` avec titre, résumé, genres, acteurs | `custom-movie.page.spec` | oui | |
| E1 | User | Depuis la console navigateur, tenter `updateDoc(users/{monUid}, {role:'admin'})` | Refusé (permission-denied) — nécessite les règles publiées | — | oui | |
| E2 | User | Tenter `addDoc(films, …)` | Refusé (permission-denied) | — | oui | |
| E3 | User | Tenter de modifier `users/{autreUid}` | Refusé (permission-denied) | — | oui | |
| F1 | Admin | Hors ligne, ouvrir `/admin` | Message d'erreur + bouton « Réessayer » (pas d'écran vide) | `admin.page.spec` | oui | |

## Anomalies relevées pendant l'intégration

| # | Constat | Gravité | Proposition |
| --- | --- | --- | --- |
| 1 | `login.page.spec.ts` et `register.page.spec.ts` échouent (`No provider found for ActivatedRoute`) | Moyenne | Ajouter `provideRouter([])` dans leur `TestBed` |
| 2 | `package-lock.json` désynchronisé de `package.json` (`npm ci` échoue ; `@emnapi/*` manquants) | Moyenne | Lancer `npm install` et commiter le lockfile |
| 3 | `src/environments/tmdb.config.example.ts` contient un jeton TMDB qui semble réel (le vrai fichier est ignoré par git) | Haute | Remplacer par un texte factice et régénérer le jeton côté TMDB |
| 4 | `e2e/app.spec.ts` attend encore le texte du modèle Ionic (« Ready to create an app? ») | Faible | Adapter ou supprimer ce test |
| 5 | Barre d'en-tête de l'accueil : 5 boutons texte, trop large sur petit écran | Moyenne | Barre de navigation commune (onglets en bas) — à décider avec l'équipe pour éviter les conflits |
| 6 | La page admin d'origine risquait de ne pas se rafraîchir après chargement (Angular zoneless + champs simples), non vérifié sur appareil | Prévenue | Passage aux signals dans cette livraison |
