// Les amis de Mahana : ils se gagnent en apprenant (étoiles, mondes finis, badges, régularité), pas avec des pièces.
// Dessinés dans le même style que Mahana (tête ronde, grands yeux, joues roses).
import { LEVELS as HEURE } from './heure/levels.js';
import { LEVELS as ANGLAIS, CHAPTERS } from './anglais/levels.js';
import { LEVELS as MATHS_CP } from './cp/maths.js';
import { LEVELS as FRANCAIS_CP } from './cp/francais.js';
import { badgesFor } from './badges.js';
import { totalStars, classeOf } from './store.js';

const playable = (L) => L.filter((l) => !l.soon);
const done = (p, L) => playable(L).filter((l) => p.levels[l.id]?.stars).length;
const chaptersDone = (p) => CHAPTERS.filter((c) => ANGLAIS.filter((l) => l.chapter === c.id && !l.soon).every((l) => p.levels[l.id]?.stars)).length;
// progrès vers le déblocage : [valeur, objectif, unité]
const PROGRESS = {
  bao: (p) => [totalStars(p), 10, '⭐'],
  lani: (p) => [totalStars(p), 25, '⭐'],
  // Hina et Momo : finir un monde de sa classe (au CP, la Prairie des Nombres et la Cabane des Mots)
  hina: (p) => (classeOf(p) === 'CP' ? [done(p, MATHS_CP), MATHS_CP.length, 'niveaux'] : [done(p, HEURE), playable(HEURE).length, 'niveaux']),
  nalu: (p) => [totalStars(p), 40, '⭐'],
  momo: (p) => (classeOf(p) === 'CP' ? [done(p, FRANCAIS_CP), FRANCAIS_CP.length, 'niveaux'] : [chaptersDone(p), CHAPTERS.length, 'chapitres']),
  poe: (p) => [p.badges.length, 6, 'badges'],
  vai: (p) => [(p.days || []).length, 7, 'jours'],
  koa: (p) => [totalStars(p), 80, '⭐'],
  ahi: (p) => [badgesFor(p).filter((b) => p.badges.includes(b.id)).length, badgesFor(p).length, 'badges'],
};
const INK = '#2f2a2a';

const eye = (cx, cy = 91, r = 9.5, iris = INK) => `
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff"/>
  <circle cx="${cx}" cy="${cy + 1}" r="${r * 0.65}" fill="${iris}"/>
  ${iris !== INK ? `<circle cx="${cx}" cy="${cy + 1}" r="${r * 0.35}" fill="${INK}"/>` : ''}
  <circle cx="${cx + r * 0.23}" cy="${cy - 1.5}" r="${r * 0.24}" fill="#fff"/>`;
const eyes = (y = 91, r = 9.5, iris) => eye(73, y, r, iris) + eye(127, y, r, iris);
const smile = (y = 119, c = INK) => `<path d="M100 ${y - 4} L100 ${y} M88 ${y} Q94 ${y + 8} 100 ${y} Q106 ${y + 8} 112 ${y}" stroke="${c}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
const nose = (y = 111, c = INK) => `<ellipse cx="100" cy="${y}" rx="9" ry="6.5" fill="${c}"/><ellipse cx="97" cy="${y - 2}" rx="3" ry="1.6" fill="#fff" opacity=".35"/>`;
const cheeks = (y = 120, o = 0.6) => `<ellipse cx="50" cy="${y}" rx="12" ry="7" fill="#ffab91" opacity="${o}"/><ellipse cx="150" cy="${y}" rx="12" ry="7" fill="#ffab91" opacity="${o}"/>`;
const head = (fill, line) => `<ellipse cx="100" cy="102" rx="76" ry="68" fill="${fill}" stroke="${line}" stroke-width="3"/>`;

export const AMIS = [
  {
    id: 'bao', name: 'Bao', animal: 'le panda roux', sens: '« trésor » en chinois', unlock: '⭐ 10 étoiles',
    fact: 'Le panda roux mange du bambou, comme Mahana, et dort enroulé dans sa queue touffue.',
    svg: () => `
      <path d="M30 60 L40 14 L78 40 Z" fill="#c85a24"/><path d="M42 50 L46 26 L66 42 Z" fill="#fff"/>
      <path d="M170 60 L160 14 L122 40 Z" fill="#c85a24"/><path d="M158 50 L154 26 L134 42 Z" fill="#fff"/>
      ${head('#e07a3a', '#c85a24')}
      <ellipse cx="66" cy="70" rx="16" ry="9" fill="#fff"/><ellipse cx="134" cy="70" rx="16" ry="9" fill="#fff"/>
      <path d="M60 100 Q70 128 100 134 Q130 128 140 100 Q132 120 100 122 Q68 120 60 100 Z" fill="#fff"/>
      <ellipse cx="100" cy="124" rx="34" ry="22" fill="#fff"/>
      <path d="M58 84 Q54 112 70 120" stroke="#8a3412" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M142 84 Q146 112 130 120" stroke="#8a3412" stroke-width="7" fill="none" stroke-linecap="round"/>
      ${eyes()}${nose(111)}${smile(121)}${cheeks(126, 0.45)}`,
  },
  {
    id: 'lani', name: 'Lani', animal: 'la lapine', sens: '« le ciel »', unlock: '⭐ 25 étoiles',
    fact: "Le lapin peut tourner ses longues oreilles dans tous les sens pour mieux entendre.",
    svg: () => `
      <ellipse cx="72" cy="40" rx="17" ry="38" transform="rotate(-12 72 26)" fill="#f6efe8" stroke="#e6d8cb" stroke-width="3"/>
      <ellipse cx="72" cy="42" rx="8" ry="28" transform="rotate(-12 72 28)" fill="#f7b3c6"/>
      <ellipse cx="130" cy="40" rx="17" ry="38" transform="rotate(14 130 26)" fill="#f6efe8" stroke="#e6d8cb" stroke-width="3"/>
      <ellipse cx="130" cy="42" rx="8" ry="28" transform="rotate(14 130 28)" fill="#f7b3c6"/>
      ${head('#f6efe8', '#e6d8cb')}
      ${eyes(94)}
      <path d="M92 108 L108 108 L100 117 Z" fill="#ef7fa2" stroke="#d55d84" stroke-width="2" stroke-linejoin="round"/>
      <path d="M100 117 L100 122 M90 122 Q95 129 100 122 Q105 129 110 122" stroke="${INK}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      <path d="M100 124 h-6 v8 h12 v-8 Z" fill="#fff" stroke="#e0d6cc" stroke-width="1.5"/>
      ${cheeks(120, 0.7)}`,
  },
  {
    id: 'hina', name: 'Hina', animal: 'la chouette', sens: '« la lune »', unlock: '🕐 Finir la Clairière du Temps', unlockCP: '🐞 Finir la Prairie des Nombres',
    fact: "La chouette ne peut pas bouger ses yeux : elle tourne la tête, presque jusque derrière elle !",
    svg: () => `
      <path d="M36 62 L30 18 L72 44 Z" fill="#8d6e63"/><path d="M164 62 L170 18 L128 44 Z" fill="#8d6e63"/>
      ${head('#a1887f', '#8d6e63')}
      <path d="M100 158 Q70 150 64 130 M100 158 Q130 150 136 130" stroke="#8d6e63" stroke-width="3" fill="none"/>
      <path d="M84 140 q4 5 8 0 M108 140 q4 5 8 0 M96 150 q4 5 8 0" stroke="#efe3d6" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="72" cy="90" r="29" fill="#f3e6d4"/><circle cx="128" cy="90" r="29" fill="#f3e6d4"/>
      ${eye(72, 90, 15, '#f6b93b')}${eye(128, 90, 15, '#f6b93b')}
      <path d="M92 108 L108 108 L100 124 Z" fill="#f39c12" stroke="#d17a00" stroke-width="2.5" stroke-linejoin="round"/>
      ${cheeks(124, 0.45)}`,
  },
  {
    id: 'nalu', name: 'Nalu', animal: 'la loutre', sens: '« la vague »', unlock: '⭐ 40 étoiles',
    fact: 'Pour dormir sur l’eau sans dériver, les loutres se tiennent par la main.',
    svg: () => `
      <circle cx="40" cy="70" r="16" fill="#7a4f2f"/><circle cx="160" cy="70" r="16" fill="#7a4f2f"/>
      <circle cx="41" cy="71" r="8" fill="#b58763"/><circle cx="159" cy="71" r="8" fill="#b58763"/>
      ${head('#8d5f3a', '#734a2b')}
      <ellipse cx="100" cy="124" rx="44" ry="32" fill="#e9d3b8"/>
      <ellipse cx="66" cy="78" rx="10" ry="5" fill="#e9d3b8"/><ellipse cx="134" cy="78" rx="10" ry="5" fill="#e9d3b8"/>
      ${eyes(94)}${nose(112)}${smile(122)}
      <path d="M70 116 L46 112 M70 122 L46 124 M130 116 L154 112 M130 122 L154 124" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".9"/>
      ${cheeks(132, 0.45)}`,
  },
  {
    id: 'momo', name: 'Momo', animal: 'le petit singe des neiges', sens: '« la pêche » en japonais', unlock: '🧭 Finir le Sentier de la Découverte', unlockCP: '🏡 Finir la Cabane des Mots',
    fact: "Au Japon, les singes des neiges se réchauffent l’hiver dans des bains d’eau chaude.",
    svg: () => `
      <circle cx="30" cy="104" r="20" fill="#f2a397"/><circle cx="170" cy="104" r="20" fill="#f2a397"/>
      ${head('#c9bfb5', '#aea398')}
      <path d="M100 66 Q118 44 138 64 Q158 86 146 118 Q138 150 100 152 Q62 150 54 118 Q42 86 62 64 Q82 44 100 66 Z" fill="#f4aea2"/>
      <path d="M70 46 Q84 30 100 44 Q116 30 130 46" stroke="#aea398" stroke-width="3" fill="none" stroke-linecap="round"/>
      ${eyes(94, 9)}
      <ellipse cx="94" cy="114" rx="3" ry="4" fill="#9b4b42"/><ellipse cx="106" cy="114" rx="3" ry="4" fill="#9b4b42"/>
      <path d="M86 126 Q100 138 114 126" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <ellipse cx="62" cy="124" rx="9" ry="6" fill="#e7776a" opacity=".55"/><ellipse cx="138" cy="124" rx="9" ry="6" fill="#e7776a" opacity=".55"/>`,
  },
  {
    id: 'poe', name: 'Poe', animal: 'la tortue', sens: '« la perle »', unlock: '🏆 6 badges',
    fact: "La tortue existe depuis plus de 200 millions d’années : elle a connu les dinosaures !",
    svg: () => `
      <path d="M16 150 Q16 76 100 76 Q184 76 184 150 Z" fill="#5d8f3a" stroke="#466e2b" stroke-width="3"/>
      <path d="M60 92 L80 84 L96 96 L88 118 L66 118 Z M104 96 L120 84 L140 92 L134 118 L112 118 Z M36 128 L60 118 L64 146 L30 148 Z M140 118 L164 128 L170 148 L136 146 Z" fill="#7cb342" opacity=".7"/>
      <ellipse cx="100" cy="120" rx="56" ry="52" fill="#9ccc65" stroke="#7cb342" stroke-width="3"/>
      ${eye(80, 114, 9)}${eye(120, 114, 9)}
      <circle cx="94" cy="132" r="2" fill="${INK}"/><circle cx="106" cy="132" r="2" fill="${INK}"/>
      <path d="M86 142 Q100 154 114 142" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <ellipse cx="62" cy="138" rx="9" ry="6" fill="#ffab91" opacity=".6"/><ellipse cx="138" cy="138" rx="9" ry="6" fill="#ffab91" opacity=".6"/>`,
  },
  {
    id: 'vai', name: 'Vai', animal: 'la grenouille', sens: '« l’eau »', unlock: '📅 Jouer 7 jours différents',
    fact: "La grenouille boit… par la peau ! Elle n’a pas besoin d’ouvrir la bouche.",
    svg: () => `
      <ellipse cx="100" cy="112" rx="80" ry="56" fill="#7bc950" stroke="#5aa832" stroke-width="3"/>
      <circle cx="62" cy="62" r="28" fill="#7bc950" stroke="#5aa832" stroke-width="3"/>
      <circle cx="138" cy="62" r="28" fill="#7bc950" stroke="#5aa832" stroke-width="3"/>
      ${eye(62, 62, 16)}${eye(138, 62, 16)}
      <circle cx="92" cy="104" r="2.5" fill="#2f6b1a"/><circle cx="108" cy="104" r="2.5" fill="#2f6b1a"/>
      <path d="M58 118 Q100 150 142 118" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M92 130 Q100 142 108 130 Z" fill="#ef7fa2"/>
      <ellipse cx="46" cy="118" rx="12" ry="7" fill="#ffab91" opacity=".6"/><ellipse cx="154" cy="118" rx="12" ry="7" fill="#ffab91" opacity=".6"/>`,
  },
  {
    id: 'koa', name: 'Koa', animal: 'le bébé tigre', sens: '« courageux »', unlock: '⭐ 80 étoiles',
    fact: "Les rayures du tigre sont comme nos empreintes : il n’y en a pas deux pareilles.",
    svg: () => `
      <circle cx="44" cy="48" r="22" fill="#f08c2e"/><circle cx="156" cy="48" r="22" fill="#f08c2e"/>
      <circle cx="46" cy="50" r="11" fill="#fff3e0"/><circle cx="154" cy="50" r="11" fill="#fff3e0"/>
      ${head('#f5a142', '#e08328')}
      <path d="M100 36 L100 52 M86 38 L90 54 M114 38 L110 54" stroke="#3b2f2a" stroke-width="5" stroke-linecap="round"/>
      <path d="M26 92 L46 96 M28 110 L46 108 M174 92 L154 96 M172 110 L154 108" stroke="#3b2f2a" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="100" cy="122" rx="38" ry="26" fill="#fff8ee"/>
      <ellipse cx="70" cy="78" rx="12" ry="6" fill="#fff8ee"/><ellipse cx="130" cy="78" rx="12" ry="6" fill="#fff8ee"/>
      ${eyes(94)}${nose(110, '#e57373')}${smile(119)}${cheeks(124, 0.4)}`,
  },
  {
    id: 'ahi', name: 'Ahi', animal: 'le petit dragon', sens: '« le feu »', unlock: '🏆 Tous les badges',
    fact: 'Le dragon n’existe que dans les légendes… mais le dragon de Komodo, un lézard géant, existe vraiment !',
    svg: () => `
      <path d="M58 52 L46 8 L80 40 Z M142 52 L154 8 L120 40 Z" fill="#ffd54f" stroke="#f9a825" stroke-width="3" stroke-linejoin="round"/>
      <path d="M30 80 L4 62 L12 94 L0 110 L32 108 Z M170 80 L196 62 L188 94 L200 110 L168 108 Z" fill="#9575cd" stroke="#7e57c2" stroke-width="3" stroke-linejoin="round"/>
      ${head('#4db6ac', '#2f9488')}
      <path d="M84 36 L92 22 L100 36 L108 22 L116 36" fill="#ff8a65" stroke="#f4511e" stroke-width="2.5" stroke-linejoin="round"/>
      <ellipse cx="100" cy="124" rx="40" ry="28" fill="#b2dfdb"/>
      ${eyes(90, 11)}
      <ellipse cx="91" cy="114" rx="3.5" ry="2.5" fill="#1f6d64"/><ellipse cx="109" cy="114" rx="3.5" ry="2.5" fill="#1f6d64"/>
      <path d="M84 126 Q100 140 116 126" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path d="M94 131 L98 136 L102 131" fill="#fff" stroke="#ddd" stroke-width="1"/>
      ${cheeks(122, 0.55)}`,
  },
];

// Condition affichée : au CP, Hina et Momo se gagnent dans les mondes du CP
export const unlockOf = (p, a) => (classeOf(p) === 'CP' && a.unlockCP) || a.unlock;

export const amiOf = (id) => AMIS.find((a) => a.id === id);

export function amiSVG(a, size = 100, { locked = false, cls = '' } = {}) {
  return `<svg class="ami ${cls} ${locked ? 'ami--locked' : ''}" width="${size}" height="${size}" viewBox="0 0 200 200" overflow="visible" role="img" aria-label="${locked ? 'Ami secret' : `${a.name}, ${a.animal}`}">${a.svg()}</svg>`;
}

export function amiProgress(p, a) {
  const [n, goal, unit] = PROGRESS[a.id](p);
  return { n: Math.min(n, goal), goal, unit, ok: n >= goal };
}

// Renvoie les amis nouvellement gagnés (et les enregistre)
export function checkAmis(p) {
  p.amis = p.amis || [];
  const fresh = AMIS.filter((a) => !p.amis.includes(a.id) && amiProgress(p, a).ok);
  fresh.forEach((a) => p.amis.push(a.id));
  if (fresh.length && !p.friend) p.friend = fresh[0].id; // le premier ami accompagne Mahana tout de suite
  return fresh;
}
