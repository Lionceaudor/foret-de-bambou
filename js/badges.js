// Badges : on récompense autant la persévérance que la réussite.
import { LEVELS } from './heure/levels.js';
import { ACCESSORIES, FURS } from './mahana.js';

const bought = (p) => p.owned.filter((id) => ([...ACCESSORIES, ...FURS].find((a) => a.id === id)?.price || 0) > 0);

export const BADGES = [
  { id: 'premier-pas', emoji: '🌱', name: 'Première pousse', desc: 'Terminer un premier niveau', test: (p) => Object.keys(p.levels).length >= 1 },
  { id: 'eleve-lucas', emoji: '📺', name: 'Élève de Maître Lucas', desc: 'Regarder une vidéo de Maître Lucas', test: (p) => p.stats.videos >= 1 },
  { id: 'courage', emoji: '💪', name: 'Courage de panda', desc: 'Retrouver la bonne réponse après une erreur, 10 fois', test: (p) => p.stats.recovered >= 10 },
  { id: 'sans-faute', emoji: '🌟', name: 'Sans faute !', desc: 'Finir un niveau sans aucune erreur', test: (p) => p.stats.perfect >= 1 },
  { id: 'triple', emoji: '⭐', name: 'Triple étoile', desc: 'Gagner 3 étoiles à un niveau', test: (p) => Object.values(p.levels).some((l) => l.stars >= 3) },
  { id: 'bambou-50', emoji: '🎋', name: 'Forêt de bonnes réponses', desc: '50 bonnes réponses', test: (p) => p.stats.correct >= 50 },
  { id: 'styliste', emoji: '🎀', name: 'Styliste', desc: 'Offrir un accessoire à Mahana', test: (p) => bought(p).length >= 1 },
  { id: 'maitre-temps', emoji: '🕐', name: 'Maître du temps', desc: "Finir tous les niveaux de l'heure", test: (p) => LEVELS.filter((l) => !l.soon).every((l) => p.levels[l.id]?.stars) },
];

// Renvoie les badges nouvellement gagnés (et les enregistre)
export function checkBadges(p) {
  const fresh = BADGES.filter((b) => !p.badges.includes(b.id) && b.test(p));
  fresh.forEach((b) => p.badges.push(b.id));
  return fresh;
}
