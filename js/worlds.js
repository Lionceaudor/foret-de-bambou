// Les « mondes » de la forêt : un par matière, chacun avec ses niveaux et ses écrans.
import { LEVELS as HEURE } from './heure/levels.js';
import * as heure from './heure/game.js';
import { LEVELS as ANGLAIS, CHAPTERS as CH_ANGLAIS } from './anglais/levels.js';
import * as anglais from './anglais/game.js';
import { LEVELS as MATHS_CP, CHAPTERS as CH_MATHS_CP } from './cp/maths.js';
import { LEVELS as FRANCAIS_CP, CHAPTERS as CH_FRANCAIS_CP } from './cp/francais.js';
import * as cp from './cp/game.js';
import { classeOf } from './store.js';

// classe : les mondes de chaque classe (l'accueil n'affiche que ceux de la classe du joueur)
export const WORLDS = [
  { id: 'maths-cp', classe: 'CP', emoji: '🐞', name: 'La Prairie des Nombres', topic: 'Mathématiques', short: 'Maths', color: '#f2b234', open: true, fr: true,
    levels: MATHS_CP, chapters: CH_MATHS_CP, lesson: cp.renderLesson, game: cp.renderGame },
  { id: 'francais-cp', classe: 'CP', emoji: '🏡', name: 'La Cabane des Mots', topic: 'Lire et écrire', short: 'Français', color: '#5aa9e6', open: true, fr: true,
    levels: FRANCAIS_CP, chapters: CH_FRANCAIS_CP, lesson: cp.renderLesson, game: cp.renderGame },
  { id: 'heure', classe: 'CE2', emoji: '🕐', name: 'La Clairière du Temps', topic: "Lire l'heure", color: '#7cc576', open: true,
    levels: HEURE, lesson: heure.renderLesson, game: heure.renderGame },
  { id: 'anglais', classe: 'CE2', emoji: '🧭', name: 'Le Sentier de la Découverte', topic: 'Anglais', color: '#ef8f7a', open: true,
    levels: ANGLAIS, chapters: CH_ANGLAIS, lesson: anglais.renderLesson, game: anglais.renderGame },
  { id: 'tables', classe: 'CE2', emoji: '🍄', name: 'Le Bois des Multiplications', topic: 'Tables de multiplication', short: 'Tables', color: '#ffb74d' },
  { id: 'monnaie', classe: 'CE2', emoji: '🌰', name: 'Le Marché des Écureuils', topic: 'La monnaie', color: '#a1887f' },
  { id: 'conjugaison', classe: 'CE2', emoji: '🦋', name: 'Le Jardin des Verbes', topic: 'Conjugaison', color: '#ba68c8' },
  { id: 'mesures', classe: 'CE2', emoji: '🌊', name: 'La Rivière des Mesures', topic: 'Longueurs, masses, contenances', short: 'Mesures', color: '#4fc3f7' },
];

// Chaque niveau connaît son monde et le niveau suivant de son chapitre
for (const w of WORLDS.filter((x) => x.open)) {
  w.levels.forEach((l, i) => {
    l.world = w.id;
    if (w.fr) l.fr = true; // consignes lues en français (CP)
    const n = w.levels[i + 1];
    l.next = n && !n.soon && n.chapter === l.chapter ? n : null;
  });
}

export const worldsFor = (p) => WORLDS.filter((w) => w.classe === classeOf(p));

export const world = (id) => WORLDS.find((w) => w.id === id && w.open);

export function findLevel(id) {
  for (const w of WORLDS.filter((x) => x.open)) {
    const level = w.levels.find((l) => l.id === id && !l.soon);
    if (level) return { w, level };
  }
  return null;
}

// Un niveau est ouvert si c'est le premier de son chapitre, ou si le précédent a au moins une étoile
export function isUnlocked(w, i, stars) {
  const l = w.levels[i], prev = w.levels[i - 1];
  if (l.soon) return false;
  if (!prev || prev.chapter !== l.chapter) return true;
  return stars(prev.id) > 0;
}
