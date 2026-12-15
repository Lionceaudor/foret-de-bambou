// Badges : on récompense autant la persévérance que la réussite.
import { LEVELS } from './heure/levels.js';
import { LEVELS as ANGLAIS, CHAPTERS } from './anglais/levels.js';
import { LEVELS as MATHS_CP, CHAPTERS as CH_MATHS } from './cp/maths.js';
import { LEVELS as FRANCAIS_CP, CHAPTERS as CH_FRANCAIS } from './cp/francais.js';
import { findItem } from './mahana.js';
import { classeOf } from './store.js';

const allDone = (p, L) => L.every((l) => p.levels[l.id]?.stars);
const chapterDone = (p, L, CH) => CH.some((c) => allDone(p, L.filter((l) => l.chapter === c.id)));
const bought = (p) => p.owned.filter((id) => (findItem(id)?.price || 0) > 0);

export const BADGES = [
  { id: 'premier-pas', emoji: '🌱', name: 'Première pousse', desc: 'Terminer un premier niveau', test: (p) => Object.keys(p.levels).length >= 1 },
  { id: 'eleve-lucas', emoji: '📺', name: 'Élève de Maître Lucas', desc: 'Regarder une vidéo de Maître Lucas', test: (p) => p.stats.videos >= 1 },
  { id: 'courage', emoji: '💪', name: 'Courage de panda', desc: 'Retrouver la bonne réponse après une erreur, 10 fois', test: (p) => p.stats.recovered >= 10 },
  { id: 'sans-faute', emoji: '🌟', name: 'Sans faute !', desc: 'Finir un niveau sans aucune erreur', test: (p) => p.stats.perfect >= 1 },
  { id: 'triple', emoji: '⭐', name: 'Triple étoile', desc: 'Gagner 3 étoiles à un niveau', test: (p) => Object.values(p.levels).some((l) => l.stars >= 3) },
  { id: 'bambou-50', emoji: '🎋', name: 'Forêt de bonnes réponses', desc: '50 bonnes réponses', test: (p) => p.stats.correct >= 50 },
  { id: 'styliste', emoji: '🎀', name: 'Styliste', desc: 'Offrir un accessoire à Mahana', test: (p) => bought(p).length >= 1 },
  // classe : badge propre à une classe (les autres sont pour tout le monde)
  { id: 'maitre-temps', classe: 'CE2', emoji: '🕐', name: 'Maître du temps', desc: "Finir tous les niveaux de l'heure", test: (p) => LEVELS.filter((l) => !l.soon).every((l) => p.levels[l.id]?.stars) },
  { id: 'explorateur', classe: 'CE2', emoji: '🧭', name: 'Petit explorateur', desc: "Finir un chapitre d'anglais", test: (p) => CHAPTERS.some((c) => ANGLAIS.filter((l) => l.chapter === c.id).every((l) => p.levels[l.id]?.stars)) },
  { id: 'globe-trotteur', classe: 'CE2', emoji: '🇬🇧', name: 'Globe-trotteur', desc: "Finir tous les chapitres d'anglais", test: (p) => ANGLAIS.every((l) => p.levels[l.id]?.stars) },
  { id: 'as-des-nombres', classe: 'CP', emoji: '🐞', name: 'As des nombres', desc: 'Finir un chapitre de la Prairie des Nombres', test: (p) => chapterDone(p, MATHS_CP, CH_MATHS) },
  { id: 'petit-lecteur', classe: 'CP', emoji: '📖', name: 'Petit lecteur', desc: 'Finir un chapitre de la Cabane des Mots', test: (p) => chapterDone(p, FRANCAIS_CP, CH_FRANCAIS) },
  { id: 'grand-du-cp', classe: 'CP', emoji: '🎒', name: 'Grand du CP', desc: 'Finir les deux mondes du CP', test: (p) => allDone(p, MATHS_CP) && allDone(p, FRANCAIS_CP) },
];

// Les badges proposés au joueur : ceux de tout le monde et ceux de sa classe
export const badgesFor = (p) => BADGES.filter((b) => !b.classe || b.classe === classeOf(p));

// Renvoie les badges nouvellement gagnés (et les enregistre)
export function checkBadges(p) {
  const fresh = badgesFor(p).filter((b) => !p.badges.includes(b.id) && b.test(p));
  fresh.forEach((b) => p.badges.push(b.id));
  return fresh;
}
