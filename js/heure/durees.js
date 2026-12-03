// Étape 9 : les durées (heure de fin, durée entre deux heures, conversions).
import { written, pad } from './format.js';

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

export function fmtDur(d) {
  if (d < 60) return `${d}\u00a0min`;
  const h = Math.floor(d / 60), m = d % 60;
  return m ? `${h}\u00a0h\u00a0${pad(m)}\u00a0min` : `${h}\u00a0h`;
}

const SCENES = [
  { emoji: '🎬', act: 'Le dessin animé', durs: [25, 30, 45, 50], hs: [14, 15, 16, 17] },
  { emoji: '⚽', act: 'La récréation', durs: [15, 20, 25], hs: [10] },
  { emoji: '🏊', act: 'Le cours de natation', durs: [30, 40, 45], hs: [14, 15, 16] },
  { emoji: '🎂', act: "La fête d'anniversaire de Mahana", durs: [60, 75, 90], hs: [14, 15] },
  { emoji: '📖', act: 'Les devoirs', pl: true, durs: [20, 25, 35], hs: [17] },
  { emoji: '🚌', act: 'Le trajet en bus', durs: [10, 15, 20, 35], hs: [8, 13] },
  { emoji: '🎹', act: 'Le cours de piano', durs: [30, 45], hs: [17, 18] },
  { emoji: '🧺', act: 'Le pique-nique', durs: [45, 60, 80], hs: [12] },
];

const CONV = [
  { q: '1 heure = … minutes', a: '60', d: ['100', '30', '24'], hint: 'La grande aiguille fait un tour complet en 1 heure : compte de 5 en 5 sur tout le tour !' },
  { q: 'Une demi-heure = … minutes', a: '30', d: ['50', '15', '60'], hint: 'Une demi-heure, c\'est la moitié d\'une heure. 1 heure = 60 minutes.' },
  { q: "Un quart d'heure = … minutes", a: '15', d: ['25', '4', '30'], hint: "Un quart d'heure : la grande aiguille va du 12 au 3." },
  { q: "Trois quarts d'heure = … minutes", a: '45', d: ['30', '75', '34'], hint: "Trois quarts d'heure : la grande aiguille va du 12 au 9." },
  { q: '1 minute = … secondes', a: '60', d: ['100', '10', '30'], hint: '1 minute, c\'est le temps que met la trotteuse pour faire un tour : 60 petits traits.' },
  { q: '1 jour = … heures', a: '24', d: ['12', '60', '100'], hint: 'La petite aiguille fait 2 tours par jour : 12 + 12 = ?' },
  { q: '2 heures = … minutes', a: '120', d: ['200', '100', '60'], hint: '1 heure = 60 minutes. Alors 2 heures = 60 + 60.' },
  { q: '1 h 30 min = … minutes', a: '90', d: ['130', '60', '80'], hint: '1 heure = 60 minutes. Ajoute les 30 minutes : 60 + 30.' },
  { q: '90 minutes = …', a: '1 h 30 min', d: ['1 h 90 min', '9 h', '1 h 10 min'], hint: '90 minutes, c\'est 60 minutes + 30 minutes. Et 60 minutes = 1 heure !' },
  { q: '75 minutes = …', a: '1 h 15 min', d: ['1 h 75 min', '7 h 5 min', '1 h 25 min'], hint: '75 minutes, c\'est 60 minutes + 15 minutes. Et 60 minutes = 1 heure !' },
];

function scenario() {
  const s = pick(SCENES);
  const d = pick(s.durs);
  const sh = pick(s.hs);
  const sm = rnd(0, 11) * 5;
  const end = sh * 60 + sm + d;
  return { s, d, sh, sm, eh: Math.floor(end / 60), em: end % 60 };
}

const h12 = (h) => (h % 12) || 12;
// Accord du verbe : « Le cours commence », « Les devoirs commencent »
const v = (s, sing, plur) => (s.pl ? plur : sing);

function endHint({ d, sh, sm }) {
  if (d >= 60) return `${fmtDur(d)}, c'est <b>1 heure</b> et encore <b>${d - 60} minutes</b>.<br>Ajoute d'abord 1 heure, puis le reste !`;
  if (sm + d >= 60) return `De ${written(sh, sm)} à <b>${sh + 1} h</b>, il y a <b>${60 - sm} min</b>.<br>Il reste encore ${d - (60 - sm)} min à ajouter !`;
  return `On avance de ${d} minutes : ${sm} + ${d} = ? minutes.`;
}

function betweenHint({ sh, sm, eh, em, d }) {
  if (d >= 60) return `Ajoute d'abord <b>1 heure</b> à ${written(sh, sm)}. Combien de minutes reste-t-il jusqu'à ${written(eh, em)} ?`;
  if (eh > sh) return `De ${written(sh, sm)} à <b>${eh} h</b>, il y a <b>${60 - sm} min</b>.<br>Puis de ${eh} h à ${written(eh, em)}, il y a <b>${em} min</b>. Additionne !`;
  return `Compte de 5 en 5, de ${sm} minutes jusqu'à ${em} minutes.`;
}

function uniqueOptions(correct, cands, toText) {
  const seen = new Set([toText(correct)]);
  const out = [{ text: toText(correct), correct: true }];
  for (const c of shuffle(cands)) {
    const t = toText(c);
    if (t === null || seen.has(t)) continue;
    seen.add(t); out.push({ text: t, correct: false });
    if (out.length === 4) break;
  }
  return shuffle(out);
}

function makeEnd() {
  const sc = scenario();
  const { s, d, sh, sm, eh, em } = sc;
  const endT = eh * 60 + em;
  const cands = [endT + 5, endT - 5, endT + 10, endT - 10, endT + 60, sh * 60 + ((sm + d) % 60), (sh + 1) * 60 + sm];
  return {
    type: 'read', kind: 'dur', visual: 'start', h: h12(sh), m: sm, dur: d,
    goal: `${s.emoji} ${s.act} ${v(s, 'commence', 'commencent')} à <b>${written(sh, sm)}</b> et ${v(s, 'dure', 'durent')} <b>${fmtDur(d)}</b>. À quelle heure ça se termine ?`,
    options: uniqueOptions(endT, cands, (t) => (t <= sh * 60 + sm || t >= 24 * 60 ? null : written(Math.floor(t / 60), t % 60))),
    hint: endHint(sc),
    solution: `${written(sh, sm)} + ${fmtDur(d)} = <b>${written(eh, em)}</b>.`,
  };
}

function makeBetween() {
  const sc = scenario();
  const { s, d, sh, sm, eh, em } = sc;
  const cands = [d + 5, d - 5, d + 10, d - 10, Math.abs(em - sm), d + 60, 60 - d];
  return {
    type: 'read', kind: 'dur', visual: 'two', h: h12(sh), m: sm, h2: h12(eh), m2: em,
    goal: `${s.emoji} ${s.act} ${v(s, 'commence', 'commencent')} à <b>${written(sh, sm)}</b> et ${v(s, 'se termine', 'se terminent')} à <b>${written(eh, em)}</b>. Combien de temps ça dure ?`,
    options: uniqueOptions(d, cands, (x) => (x > 0 && x <= 150 ? fmtDur(x) : null)),
    hint: betweenHint(sc),
    solution: `De ${written(sh, sm)} à ${written(eh, em)}, il y a <b>${fmtDur(d)}</b>.`,
  };
}

function makeDurSet() {
  let sc;
  do { sc = scenario(); } while (sc.d >= 60); // placer les aiguilles : durées de moins d'une heure
  const { s, d, sh, sm, eh, em } = sc;
  return {
    type: 'set', kind: 'dur', h: h12(eh), m: em, from: { h: h12(sh), m: sm },
    goal: `${s.emoji} ${s.act} ${v(s, 'commence', 'commencent')} à <b>${written(sh, sm)}</b> et ${v(s, 'dure', 'durent')} <b>${fmtDur(d)}</b>. Place les aiguilles sur l'heure de fin !`,
    hint: endHint(sc),
    solution: `${written(sh, sm)} + ${fmtDur(d)} = <b>${written(eh, em)}</b>.`,
  };
}

function makeConv(used) {
  let c;
  do { c = pick(CONV); } while (used.has(c.q) && used.size < CONV.length);
  used.add(c.q);
  return {
    type: 'read', kind: 'conv', visual: 'none', card: c.q,
    goal: 'Complète !',
    options: shuffle([{ text: c.a, correct: true }, ...c.d.map((t) => ({ text: t, correct: false }))]),
    hint: c.hint,
    solution: `${c.q.replace('…', `<b>${c.a}</b>`)}`,
  };
}

export function makeDurRound() {
  const used = new Set();
  const qs = [makeEnd(), makeEnd(), makeBetween(), makeBetween(), makeDurSet(), makeDurSet(), makeConv(used), makeConv(used)];
  return shuffle(qs);
}
