# 🐼 La Forêt de Bambou

Webapp de révisions pour le CE2, avec **Mahana le panda**.
Mobile d'abord, installable (PWA), sans compte, sans pub, sans traqueur.

## Lancer en local

```bash
python3 -m http.server 8765
# puis ouvrir http://localhost:8765
```

## Contenu

- **La Clairière du Temps** (lire l'heure) : 9 étapes, de l'aiguille des heures aux durées.
  Les étapes 1 à 6 sont jouables ; 7 (memory), 8 (journée de Mahana) et 9 (durées) arrivent bientôt.
- Vidéos de **Maître Lucas** intégrées via le lecteur YouTube officiel (`youtube-nocookie.com`) :
  dans chaque leçon, et en aide après 2 erreurs.
- Gamification : étoiles (1 à 3, jamais 0), pièces, garde-robe de Mahana, badges, confettis.
  Pas de chrono, pas de « game over » : indices progressifs puis solution expliquée.
- Plusieurs profils ; progression stockée dans le navigateur (`localStorage`),
  synchro NAS prévue via `setSyncAdapter()` dans `js/store.js`.

## Organisation

```
index.html, manifest.webmanifest, sw.js   PWA
css/style.css                               styles
js/app.js                                   navigation + écrans (profils, accueil, carte, garde-robe, badges)
js/store.js                                 profils et progression
js/mahana.js                                Mahana en SVG (humeurs + accessoires)
js/heure/                                   module « L'heure » (horloge, niveaux, jeu)
tools/capture.py                            captures de contrôle (Galaxy S21 simulé) + icônes PNG
```

Lors d'une mise en ligne, changer `VERSION` dans `sw.js`.
