# 🐼 La Forêt de Bambou

Webapp de révisions pour le CP et le CE2, avec **Mahana le panda**.
Mobile d'abord, installable (PWA), sans compte, sans pub, sans traqueur.

## Lancer en local

```bash
python3 -m http.server 8765
# puis ouvrir http://localhost:8765
```

## Contenu

Chaque profil a une **classe** (CP ou CE2), choisie à la création et modifiable dans Options › Modifier.
L'accueil n'affiche que les mondes de la classe du joueur.

### CP (consignes lues par la voix française du téléphone : l'enfant ne sait pas encore lire)

- **La Prairie des Nombres** (maths) : *Les nombres* (compter jusqu'à 20 · dizaines et unités, 23 ≠ 32 · nombres en lettres jusqu'à 20 puis 50 ·
  comparer avec <, >, = · avant, après, entre) et *Calculer* (tables d'addition à trou jusqu'à 10 puis 20 · doubles · moitiés · ajouter ou enlever 10 · petits problèmes lus à voix haute).
- **La Cabane des Mots** (français) : *Les sons* (même premier son · première lettre · compter les syllabes · première syllabe),
  *Je lis* (mots simples · mots avec ou, on, ch, eau · mots-outils) et *Un, une, des*.
- D'après les programmes du cycle 2 (2024) : nombres en lettres avec l'orthographe recommandée (« vingt-et-un »), doubles et moitiés du programme, égalités à trou A + B = C.

### CE2

- **La Clairière du Temps** (lire l'heure) : 9 étapes jouables
  1. les aiguilles / heures pile · 2. demi-heures · 3. quarts d'heure · 4. minutes de 5 en 5 · 5. à la minute près
  6. matin ou après-midi (24 h) · 7. memory horloge ↔ réveil · 8. la journée de Mahana (ranger dans l'ordre)
  9. les durées (heure de fin, durée entre deux heures, placer l'heure de fin, conversions h/min/s/jour)
- **Le Sentier de la Découverte** (anglais) : 4 chapitres, consignes en français et mots en anglais,
  chaque mot prononcé par la voix anglaise (britannique) du téléphone.
  - *My body* (7 étapes) : je découvre · j'écoute · je lis · memory · « Can you show me your… ? » (toucher le dessin) · hand/hands, foot/feet · « This is my… »
  - *Numbers* 1 à 20 (6 étapes, dont « How many? ») · *Colours* (5 étapes, dont « What colour is it? ») · *Animals* (5 étapes, dont « What's this? »)
  - Le premier niveau de chaque chapitre est ouvert : on peut suivre l'ordre de la classe.
- Vidéos de **Maître Lucas** intégrées via le lecteur YouTube officiel (`youtube-nocookie.com`) :
  dans chaque leçon, et en aide après 2 erreurs. Règle : aucune vidéo de plus de 10 min.
- Gamification : étoiles (1 à 3, jamais 0), pièces (moitié moins quand on rejoue un niveau déjà à 3 étoiles), garde-robe de Mahana à onglets (chapeaux, lunettes, cou, pelage, décors : 39 objets, un porté par onglet), 9 amis de Mahana gagnés en apprenant, badges, confettis.
- Options : prénom et animal, bruitages et voix anglaise séparés, recommencer un monde ou tout effacer (protégé par un code parent : l'année de naissance d'un adulte).
  Pas de chrono, pas de « game over » : indices progressifs puis solution expliquée.
- Plusieurs profils ; progression stockée dans le navigateur (`localStorage`),
  synchro NAS prévue via `setSyncAdapter()` dans `js/store.js`.

## Organisation

```
index.html, manifest.webmanifest, sw.js   PWA
css/style.css                               styles
js/app.js                                   navigation + écrans (profils, accueil, carte, garde-robe, amis, badges, options)
js/store.js                                 profils et progression
js/mahana.js                                Mahana en SVG (humeurs + accessoires) et catalogue de la garde-robe
js/amis.js                                  les 9 amis de Mahana (dessins SVG, conditions de déblocage)
js/heure/clock.js                           horloge SVG (aiguille des heures toujours pile sur le nombre)
js/heure/levels.js                          les 9 étapes, leçons, questions, indices
js/worlds.js                                liste des mondes, niveaux suivants, déblocage
js/shell.js                                 cadre commun des jeux (Mahana, consigne, pièces, fin de manche)
js/heure/game.js                            leçon + jeu de questions (lire / placer / durées)
js/heure/memory.js, order.js, durees.js     étapes 7, 8 et 9
js/anglais/levels.js                        vocabulaire, chapitres et niveaux d'anglais
js/anglais/game.js                          leçon + jeux d'anglais (quiz, « show me », memory)
js/anglais/body.js                          l'enfant dessiné en SVG (parties du corps à surligner / toucher)
js/anglais/voice.js                         voix de l'appareil : anglais (en-GB) et français (consignes du CP)
js/cp/maths.js, francais.js                 mondes du CP : chapitres, niveaux, fabrication des questions
js/cp/game.js                               leçon + jeu du CP (consignes lues, 🔊 pour réécouter)
js/cp/pics.js                               barres de dizaines, collections, nombres en lettres
tools/capture.py                            parcours de base + captures (Galaxy S21 simulé) + icônes PNG
tools/test_etapes.py                        joue les étapes 7 à 9 et prend des captures
tools/check_questions.py                    génère et contrôle 300 manches par niveau
tools/check_anglais.py                      idem pour l'anglais
tools/check_cp.py                           idem pour le CP (et recalcule les réponses)
tools/test_cp.py                            joue une manche de chaque niveau du CP, vérifie la voix française et la migration en CE2
tools/voix_fr.py                            enregistre la voix française (Pocket TTS, voix Estelle) en morceaux dans audio/fr/
audio/fr/                                   morceaux de voix enregistrée + clips.json ; s'il manque un morceau, voix du téléphone
```

Lors d'une mise en ligne, changer `VERSION` dans `sw.js`.
