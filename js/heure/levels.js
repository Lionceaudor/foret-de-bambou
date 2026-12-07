// Le Sentier de l'Heure : niveaux, leçons, génération des questions et indices.
import { written, spoken, say, minuteTarget, hourTarget } from './format.js';
import { makeDurRound } from './durees.js';

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
export const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const norm = (h) => ((((h - 1) % 12) + 12) % 12) + 1;
const H_ = '<span class="tag tag--h">petite aiguille orange</span>';
const M_ = '<span class="tag tag--m">grande aiguille bleue</span>';

// Vidéos de Maître Lucas (YouTube, intégrées en mode « sans cookies »)
// Règle : pas de vidéo de plus de 10 min (« Savoir lire l'heure », jK_HKdDkLvM, 29 min, retirée le 07/12/2026)
export const VIDEOS = {
  pleines: { id: 'hyINRBm1YbU', title: 'Les heures pleines' },
  moins: { id: 'Nih5-36Vzrw', title: 'Lire les heures : moins le quart, moins dix…' },
  minutes: { id: '20QU8x3ElAs', title: 'Lire les heures : les minutes' },
  apresmidi: { id: 'x8MPr2cyUIU', title: "Lire les heures de l'après-midi" },
  journee: { id: 'ZPqYwqsXQik', title: 'La journée' },
  unites: { id: 'u4kazJF4A-s', title: 'Relations entre les unités de temps' },
};

const SCENES = [
  { emoji: '🥐', text: 'Mahana prend son petit-déjeuner.', moment: 'le matin', hs: [7, 8], pm: false },
  { emoji: '🎒', text: "Mahana part à l'école.", moment: 'le matin', hs: [8], pm: false },
  { emoji: '📚', text: 'Mahana est en classe.', moment: 'le matin', hs: [9, 10, 11], pm: false },
  { emoji: '🎨', text: 'Mahana fait de la peinture.', moment: "l'après-midi", hs: [1, 2, 3], pm: true },
  { emoji: '🍪', text: "C'est l'heure du goûter !", moment: "l'après-midi", hs: [4], pm: true },
  { emoji: '⚽', text: 'Mahana joue au parc.', moment: "l'après-midi", hs: [5], pm: true },
  { emoji: '🛁', text: 'Mahana prend son bain.', moment: 'le soir', hs: [6, 7], pm: true },
  { emoji: '🌙', text: 'Mahana va se coucher.', moment: 'le soir', hs: [8, 9], pm: true },
];

export const LEVELS = [
  {
    id: 'heure-1', emoji: '🌱', title: 'Les aiguilles', subtitle: 'Les heures pile',
    video: VIDEOS.pleines,
    lesson: [
      { text: `Une horloge a <b>deux aiguilles</b>.<br>La ${H_} montre les <b>heures</b>.<br>La ${M_} montre les <b>minutes</b>.`, clock: { h: 3, m: 0 } },
      { text: `Quand la ${M_} est tout en haut, sur le <b>12</b>, c'est une heure <b>pile</b> !<br>Ici, la petite aiguille est sur le <b>3</b> : il est <b>3 heures</b>.` },
      { tip: 'Astuce de Mahana : on lit toujours la petite aiguille en premier !' },
    ],
    types: ['read', 'set'], fmts: ['written', 'spoken'], step: 5, okM: (m) => m === 0,
    time: () => ({ h: rnd(1, 12), m: 0 }),
    distract: (h, m) => [{ h: norm(h + 1), m }, { h: norm(h - 1), m }, { h: norm(h + 6), m }, { h: 12, m: h * 5 % 60 }],
  },
  {
    id: 'heure-2', emoji: '🌼', title: 'Les demi-heures', subtitle: '« et demie »',
    lesson: [
      { text: `Quand la ${M_} est en bas, sur le <b>6</b>, elle a fait <b>la moitié du tour</b>.<br>Il est <b>4 h 30</b>, on dit aussi <b>4 heures et demie</b>.`, clock: { h: 4, m: 30 } },
      { text: `La ${H_} est sur le <b>4</b> : ce sont les heures.<br>La ${M_} est sur le <b>6</b> : la demie !` },
      { tip: 'Astuce de Mahana : grande aiguille sur le 6 = « et demie » = 30 minutes.' },
    ],
    types: ['read', 'set'], fmts: ['written', 'spoken'], step: 5, okM: (m) => m % 30 === 0,
    time: () => ({ h: rnd(1, 12), m: Math.random() < 0.75 ? 30 : 0 }),
    distract: (h, m) => [{ h: norm(h + 1), m }, { h, m: (m + 30) % 60 }, { h: norm(h - 1), m }, { h: 6, m: h * 5 % 60 }],
  },
  {
    id: 'heure-3', emoji: '🍀', title: "Les quarts d'heure", subtitle: '« et quart », « moins le quart »',
    video: VIDEOS.moins,
    lesson: [
      { text: `${M_} sur le <b>3</b> : elle a fait un quart du tour.<br>2 h 15 = <b>2 heures et quart</b>.`, clock: { h: 2, m: 15 } },
      { text: `${M_} sur le <b>9</b> : il manque <b>un quart d'heure</b> pour arriver à 3 heures.<br>2 h 45 = <b>3 heures moins le quart</b> !`, clock: { h: 2, m: 45 } },
      { tip: "Attention au piège : à 2 h 45, la petite aiguille est sur le 2, mais on dit « 3 heures moins le quart », parce qu'on va bientôt arriver à 3 heures !" },
    ],
    types: ['read', 'set'], fmts: ['written', 'spoken'], step: 5, okM: (m) => m % 15 === 0,
    time: () => ({ h: rnd(1, 12), m: pick([15, 45, 45, 30, 15]) }),
    distract: (h, m) => [{ h: norm(h + 1), m }, { h, m: (60 - m) % 60 }, { h, m: 30 }, { h: norm(h - 1), m }, { h: m / 5, m: (h * 5) % 60 }],
  },
  {
    id: 'heure-4', emoji: '🌳', title: 'Les minutes', subtitle: 'De 5 en 5',
    video: VIDEOS.minutes, minuteLabels: true,
    lesson: [
      { text: `Entre deux nombres de l'horloge, il y a <b>5 minutes</b>.<br>On compte de 5 en 5 : 5, 10, 15, 20…`, clock: { h: 7, m: 20, minuteLabels: true } },
      { text: `Ici, la ${M_} est sur le <b>4</b> : 5, 10, 15, 20 → <b>20 minutes</b>.<br>Il est <b>7 h 20</b>.` },
      { text: `Après la demie, on peut aussi dire « moins » :<br>7 h 50 = <b>8 heures moins 10</b>.`, clock: { h: 7, m: 50, minuteLabels: true } },
      { tip: 'Piège à éviter : la grande aiguille sur le 4, ce n\'est pas « 4 minutes » mais « 20 minutes » !' },
    ],
    types: ['read', 'set'], fmts: ['written', 'spoken'], step: 5,
    time: () => ({ h: rnd(1, 12), m: pick([5, 10, 20, 25, 35, 40, 50, 55]) }),
    distract: (h, m) => [{ h, m: m / 5 }, { h: norm(h + 1), m }, { h, m: (m + 5) % 60 }, { h, m: (m + 55) % 60 }, { h: m / 5 || 12, m: (h * 5) % 60 }],
  },
  {
    id: 'heure-5', emoji: '🦋', title: 'À la minute près', subtitle: 'Les petits traits',
    video: VIDEOS.minutes, minuteLabels: true,
    lesson: [
      { text: `Chaque petit trait entre deux nombres compte pour <b>1 minute</b>.<br>On compte de 5 en 5 jusqu'au dernier nombre, puis on ajoute les petits traits.`, clock: { h: 10, m: 23, minuteLabels: true } },
      { text: `Ici : 5, 10, 15, <b>20</b>… puis 21, 22, <b>23</b>.<br>Il est <b>10 h 23</b>.` },
      { tip: 'Astuce de Mahana : pose ton doigt sur chaque petit trait en comptant.' },
    ],
    types: ['read', 'set'], fmts: ['written'], step: 1,
    time: () => { let m; do { m = rnd(1, 58); } while (m % 5 === 0); return { h: rnd(1, 12), m }; },
    distract: (h, m) => [{ h, m: m + 1 }, { h, m: m - 1 }, { h, m: m + 5 }, { h, m: m - 5 }, { h: norm(h + 1), m }, { h, m: m + 2 }],
  },
  {
    id: 'heure-6', emoji: '☀️', title: 'Matin ou après-midi ?', subtitle: '14 h = 2 h de l\'après-midi',
    video: VIDEOS.apresmidi,
    lesson: [
      { text: `Une journée dure <b>24 heures</b>, mais l'horloge n'a que 12 nombres.<br>La ${H_} fait donc <b>2 tours</b> par jour !` },
      { text: `<b>L'après-midi et le soir</b>, on ajoute 12 :<br>2 heures de l'après-midi → 2 + 12 = <b>14 h</b>.`, clock: { h: 2, m: 0 }, digital: { h: 14, m: 0 } },
      { text: `<b>Le matin</b>, on garde le même nombre :<br>9 heures du matin = <b>9 h</b>.`, clock: { h: 9, m: 0 }, digital: { h: 9, m: 0 } },
      { tip: 'Astuce de Mahana : midi, c\'est 12 h. Après midi, les heures continuent : 13, 14, 15…' },
    ],
    types: ['pm', 'pmset'], step: 5,
  },
  {
    id: 'heure-7', emoji: '⏰', title: 'Horloge et réveil', subtitle: 'Le jeu de memory', game: 'memory',
    lesson: [
      { text: `Un <b>réveil digital</b> affiche l'heure avec des chiffres :<br>d'abord les <b>heures</b>, puis les <b>minutes</b>.`, clock: { h: 8, m: 45 }, digital: { h: 8, m: 45 } },
      { text: `L'après-midi, le réveil affiche 13, 14, 15…<br><b>15:45</b>, c'est la même heure que <b>3 h 45</b> sur l'horloge !`, clock: { h: 3, m: 45 }, digital: { h: 15, m: 45 } },
      { tip: 'Jeu de memory : retourne 2 cartes. Si l\'horloge et le réveil montrent la même heure, tu gagnes la paire !' },
    ],
  },
  {
    id: 'heure-8', emoji: '🎋', title: 'La journée de Mahana', subtitle: 'Ranger dans l\'ordre', game: 'order',
    video: VIDEOS.journee,
    lesson: [
      { text: `Une journée, c'est une suite de moments :<br>le <b>matin</b>, <b>midi</b>, l'<b>après-midi</b>, le <b>soir</b> et la <b>nuit</b>.` },
      { text: `Pour ranger des activités, on cherche l'heure <b>la plus tôt</b>, puis la suivante…<br><b>8 h 30</b> vient avant <b>10 h 15</b>, qui vient avant <b>14 h</b>.` },
      { text: `Si deux activités ont la même heure, on compare les <b>minutes</b> :<br><b>14 h 05</b> vient avant <b>14 h 50</b> !` },
      { tip: 'Touche les cartes dans l\'ordre : de la plus tôt à la plus tard.' },
    ],
  },
  {
    id: 'heure-9', emoji: '⏳', title: 'Les durées', subtitle: 'Combien de temps ?', make: makeDurRound,
    video: VIDEOS.unites,
    lesson: [
      { text: `Une <b>durée</b>, c'est le temps qui passe entre le <b>début</b> et la <b>fin</b> d'une activité.` },
      { text: `<b>1 heure = 60 minutes</b><br>Une demi-heure = <b>30 minutes</b><br>Un quart d'heure = <b>15 minutes</b>` },
      { text: `Le dessin animé commence à <b>14 h 40</b> et dure <b>30 min</b>.<br>De 14 h 40 à 15 h, il y a <b>20 min</b>. Il reste <b>10 min</b> : il finit à <b>15 h 10</b> !`,
        clocks: [{ h: 2, m: 40, label: 'Début : 14 h 40' }, { h: 3, m: 10, label: 'Fin : 15 h 10' }] },
      { tip: 'Astuce de Mahana : pour calculer une durée, passe par l\'heure pile !' },
    ],
  },
];

export const ROUND_SIZE = 8;

// ---------- Génération d'une manche ----------

function makeRead(level, { h, m }) {
  const correct = { h, m };
  const seen = new Set([`${h}:${m}`]);
  const ds = [];
  for (const d of shuffle(level.distract(h, m))) {
    const v = { h: norm(d.h), m: d.m };
    if (v.m < 0 || v.m > 59 || !Number.isInteger(v.m)) continue;
    if (level.okM && !level.okM(v.m)) continue;
    const k = `${v.h}:${v.m}`;
    if (seen.has(k)) continue;
    seen.add(k); ds.push(v);
    if (ds.length === 3) break;
  }
  while (ds.length < 3) {
    const v = level.time();
    const k = `${v.h}:${v.m}`;
    if (!seen.has(k)) { seen.add(k); ds.push(v); }
  }
  const texts = new Set();
  const options = shuffle([{ ...correct, correct: true }, ...ds]).map((o) => {
    let fmt = pick(level.fmts);
    let text = say(o.h, o.m, fmt);
    if (texts.has(text)) { fmt = 'written'; text = written(o.h, o.m); }
    texts.add(text);
    return { ...o, text };
  });
  return { type: 'read', h, m, options };
}

function makeSet(level, { h, m }) {
  return { type: 'set', h, m, prompt: say(h, m, pick(level.fmts)) };
}

function makePm(type) {
  const s = pick(SCENES);
  const h = pick(s.hs);
  const m = pick([0, 0, 30, 15]);
  const h24 = s.pm ? h + 12 : h;
  if (type === 'pmset') return { type: 'set', h, m, scene: s, prompt: written(h24, m), h24 };
  const cands = shuffle([s.pm ? h : h + 12, h24 + 1, h24 - 1, s.pm ? h + 10 : h + 2]);
  const vals = [h24];
  for (const c of cands) if (!vals.includes(c) && c > 0 && c < 24 && vals.length < 4) vals.push(c);
  return {
    type: 'pm', h, m, h24, scene: s,
    options: shuffle(vals).map((v) => ({ h24: v, m, text: written(v, m), correct: v === h24 })),
  };
}

export function makeRound(level) {
  if (level.make) return level.make();
  const qs = [];
  const used = new Set();
  for (let i = 0; i < ROUND_SIZE; i++) {
    const type = level.types[i % level.types.length];
    if (type === 'pm' || type === 'pmset') { qs.push(makePm(type)); continue; }
    let t, tries = 0;
    do { t = level.time(); tries++; } while (used.has(`${t.h}:${t.m}`) && tries < 20);
    used.add(`${t.h}:${t.m}`);
    qs.push(type === 'read' ? makeRead(level, t) : makeSet(level, t));
  }
  return shuffle(qs);
}

// ---------- Indices (après une erreur) ----------

export function hintFor(level, q, answer) {
  if (q.hint) {
    if (q.type === 'set' && answer.m === q.m && answer.h !== q.h) {
      return { text: `Les minutes sont justes 👍<br>Et la ${H_} : doit-elle avancer ?`, hand: 'h' };
    }
    return { text: q.hint, hand: q.type === 'set' ? 'm' : null };
  }
  if (q.type === 'set' && q.scene) {
    if (answer.m !== q.m) return { text: `La ${M_} doit aller ${minuteTarget(q.m)}.`, hand: 'm' };
    return q.scene.pm
      ? { text: `${q.h24} h, c'est ${q.scene.moment} : on enlève <b>12</b>.<br>${q.h24} − 12 = ? C'est là que va la ${H_} !`, hand: 'h' }
      : { text: `Le matin, on garde le même nombre : la ${H_} va ${hourTarget(q.h)}.`, hand: 'h' };
  }
  if (q.type === 'pm') {
    return q.scene.pm
      ? { text: `C'est ${q.scene.moment} : on ajoute <b>12</b> au nombre de la petite aiguille !`, hand: 'h' }
      : { text: 'Le matin, on garde <b>le même nombre</b> que sur l\'horloge.', hand: 'h' };
  }
  const goodH = answer.h === q.h;
  const goodM = answer.m === q.m;
  if (q.type === 'set') {
    if (!goodM) return { text: `La ${M_} doit aller ${minuteTarget(q.m)}.`, hand: 'm' };
    return { text: `Bravo pour la grande aiguille ! 👍<br>Maintenant, la ${H_} doit être ${hourTarget(q.h)}.`, hand: 'h' };
  }
  if (goodM && !goodH) {
    if (q.m >= 45 && answer.h === norm(q.h + 1)) {
      return { text: `Les minutes sont justes 👍 Regarde bien la ${H_} : elle n'est pas sur le ${answer.h}.<br>Attention : « moins le quart » se dit avec l'heure <b>suivante</b> !`, hand: 'h' };
    }
    return { text: `Les minutes sont justes 👍<br>Regarde bien la ${H_} : sur quel nombre est-elle ?`, hand: 'h' };
  }
  if (goodH && !goodM) {
    const extra = level.id === 'heure-4' ? ' Compte de 5 en 5 !' : level.id === 'heure-5' ? ' Compte de 5 en 5, puis les petits traits.' : level.id === 'heure-3' ? ' Sur le 3 : et quart. Sur le 9 : moins le quart.' : '';
    return { text: `Les heures sont justes 👍<br>Regarde maintenant la ${M_}.${extra}`, hand: 'm' };
  }
  return { text: `Commence par la ${H_} (les heures),<br>puis la ${M_} (les minutes).`, hand: 'h' };
}

export function solutionText(q) {
  if (q.solution) return q.solution;
  if (q.h24 !== undefined) return `Il était <b>${written(q.h24, q.m)}</b>.`;
  const s = spoken(q.h, q.m), w = written(q.h, q.m);
  return s === `${q.h} heures ${q.m}` || q.m % 5 ? `Il est <b>${w}</b>.` : `Il est <b>${w}</b>, c'est-à-dire <b>${s}</b>.`;
}
