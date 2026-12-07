# Tests fonctionnels – catalogue, favoris et matching

| ID | Scénario | Résultat attendu | Auto | Résultat |
|---|---|---|---|---|
| F1 | Ouvrir l'accueil connecté | Films populaires TMDB affichés | non | |
| F2 | Rechercher « batman » | Résultats affichés dès les premières lettres | non | |
| F3 | Cliquer sur une affiche | Détails : affiche, date de sortie, genres, résumé, acteurs | non | |
| F4 | Couper le Wi-Fi puis recharger l'accueil | Message d'erreur clair, pas de plantage | non | |
| F5 | Ajouter un film aux favoris | Bouton rouge « Dans mes favoris » | non | |
| F6 | Se déconnecter puis se reconnecter | Favoris conservés | non | |
| F7 | Retirer un favori depuis « Mes favoris » | Le film disparaît | non | |
| F8 | Un second compte n'ajoute rien à mes favoris | Chaque compte a sa propre liste | non | |
| M1 | Favoris identiques entre deux comptes | Environ 100 %, badge Compatible | `matching.spec` | |
| M2 | Mêmes genres, aucun film commun | Score inférieur à 75 %, pas de badge | `matching.spec` | |
| M3 | Goûts opposés | Score faible | `matching.spec` | |
| M4 | Compte sans favoris ouvre Matching | Message invitant à ajouter des favoris | non | |
| M5 | Un compte désactivé | N'apparaît pas dans les résultats | non | |
| M6 | Filtre « profils compatibles » | Seuls les scores supérieurs à 75 % restent | non | |