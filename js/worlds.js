// Les « mondes » de la forêt : un par matière, chacun avec ses niveaux et ses écrans.
import { LEVELS as HEURE } from './heure/levels.js';
import * as heure from './heure/game.js';
import { LEVELS as ANGLAIS, CHAPTERS as CH_ANGLAIS } from './anglais/levels.js';
import * as anglais from './anglais/game.js';

export const WORLDS = [
  { id: 'heure', emoji: '🕐', name: 'La Clairière du Temps', topic: "Lire l'heure", color: '#7cc576', open: true,
    levels: HEURE, lesson: heure.renderLesson, game: heure.renderGame },
  { id: 'anglais', emoji: '🧭', name: 'Le Sentier de la Découverte', topic: 'Anglais', color: '#ef8f7a', open: true,
    levels: ANGLAIS, chapters: CH_ANGLAIS, lesson: anglais.renderLesson, game: anglais.renderGame },
  { id: 'tables', emoji: '🍄', name: 'Le Bois des Multiplications', topic: 'Tables de multiplication', short: 'Tables', color: '#ffb74d' },
  { id: 'monnaie', emoji: '🌰', name: 'Le Marché des Écureuils', topic: 'La monnaie', color: '#a1887f' },
  { id: 'conjugaison', emoji: '🦋', name: 'Le Jardin des Verbes', topic: 'Conjugaison', color: '#ba68c8' },
  { id: 'mesures', emoji: '🌊', name: 'La Rivière des Mesures', topic: 'Longueurs, masses, contenances', short: 'Mesures', color: '#4fc3f7' },
];

// Chaque niveau connaît son monde et le niveau suivant de son chapitre
for (const w of WORLDS.filter((x) => x.open)) {
  w.levels.forEach((l, i) => {
    l.world = w.id;
    const n = w.levels[i + 1];
    l.next = n && !n.soon && n.chapter === l.chapter ? n : null;
  });
}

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
