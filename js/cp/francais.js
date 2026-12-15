// La Cabane des Mots (français CP) : sons, syllabes, lecture de mots, mots-outils, un/une, un/des.
// D'après le programme de français du cycle 2 (2024), attendus du CP. L'enfant ne sait pas encore bien lire :
// toutes les consignes sont lues par la voix française de l'appareil.
import { pick, shuffle, rand } from './pics.js';

export const CHAPTERS = [
  { id: 'sons', emoji: '👂', title: 'Les sons', subtitle: 'Premier son, syllabes' },
  { id: 'lire', emoji: '📖', title: 'Je lis', subtitle: 'Des mots et des mots-outils' },
  { id: 'petits-mots', emoji: '🔤', title: 'Un, une, des', subtitle: 'Les petits mots devant les noms' },
];

// ---------- Les mots illustrés ----------
// m : le mot · e : l'image · g : masculin/féminin · son : le premier son · l : la première lettre (si elle fait ce son)
// syl : les syllabes orales (pour les compter ; absent si le compte varie selon l'accent, ex. « pomme »)
// dit : les syllabes telles que la voix doit les prononcer · lire : 1 = mot simple, 2 = mot avec ou, on, ch, eau…
// pl : le pluriel s'il ne prend pas juste un s
const W = (m, e, g, son, l, syl, extra = {}) => ({ m, e, g, son, l, syl: syl && syl.split('-'), ...extra });
export const WORDS = [
  W('lapin', '🐰', 'm', 'l', 'l', 'la-pin', { lire: 2 }),
  W('lune', '🌙', 'f', 'l', 'l', null, { lire: 1, s1: 'lu' }),
  W('lit', '🛏️', 'm', 'l', 'l', 'lit', { lire: 1 }),
  W('loup', '🐺', 'm', 'l', 'l', 'loup', { lire: 2 }),
  W('lion', '🦁', 'm', 'l', 'l', null),
  W('livre', '📖', 'm', 'l', 'l', null, { lire: 2 }),
  W('moto', '🏍️', 'f', 'm', 'm', 'mo-to', { lire: 1 }),
  W('mouton', '🐑', 'm', 'm', 'm', 'mou-ton', { lire: 2 }),
  W('maison', '🏠', 'f', 'm', 'm', 'mai-son', { lire: 2, dit: ['mè', 'zon'] }),
  W('main', '✋', 'f', 'm', 'm', 'main'),
  W('micro', '🎤', 'm', 'm', 'm', 'mi-cro'),
  W('souris', '🐭', 'f', 's', 's', 'sou-ris', { pl: 'souris', dit: ['sou', 'ri'] }),
  W('sapin', '🎄', 'm', 's', 's', 'sa-pin', { lire: 2 }),
  W('soleil', '☀️', 'm', 's', 's', 'so-leil', { lire: 2, dit: ['so', 'lèye'] }),
  W('serpent', '🐍', 'm', 's', 's', 'ser-pent', { lire: 2, dit: ['sèr', 'pan'] }),
  W('singe', '🐒', 'm', 's', 's', null),
  W('citron', '🍋', 'm', 's', null, 'ci-tron', { dit: ['si', 'tron'] }),
  W('ballon', '🎈', 'm', 'b', 'b', 'ba-llon', { dit: ['ba', 'lon'] }),
  W('bateau', '⛵', 'm', 'b', 'b', 'ba-teau', { lire: 2, pl: 'bateaux', dit: ['ba', 'to'] }),
  W('banane', '🍌', 'f', 'b', 'b', null, { lire: 2, s1: 'ba' }),
  W('bébé', '👶', 'm', 'b', 'b', 'bé-bé', { lire: 1 }),
  W('bus', '🚌', 'm', 'b', 'b', 'bus', { lire: 1, pl: 'bus' }),
  W('bougie', '🕯️', 'f', 'b', 'b', 'bou-gie', { dit: ['bou', 'ji'] }),
  W('vélo', '🚲', 'm', 'v', 'v', 'vé-lo', { lire: 1 }),
  W('vache', '🐄', 'f', 'v', 'v', null),
  W('valise', '🧳', 'f', 'v', 'v', null, { s1: 'va' }),
  W('fusée', '🚀', 'f', 'f', 'f', 'fu-sée', { dit: ['fu', 'zé'] }),
  W('feu', '🔥', 'm', 'f', 'f', 'feu', { pl: 'feux' }),
  W('fleur', '🌸', 'f', 'f', 'f', 'fleur', { lire: 2 }),
  W('fraise', '🍓', 'f', 'f', 'f', null),
  W('poisson', '🐟', 'm', 'p', 'p', 'poi-sson', { lire: 2, dit: ['poi', 'son'] }),
  W('pomme', '🍎', 'f', 'p', 'p', null, { lire: 1 }),
  W('pied', '🦶', 'm', 'p', 'p', 'pied'),
  W('papillon', '🦋', 'm', 'p', 'p', 'pa-pi-llon', { dit: ['pa', 'pi', 'yon'] }),
  W('parapluie', '☂️', 'm', 'p', 'p', 'pa-ra-pluie'),
  W('poule', '🐔', 'f', 'p', 'p', null, { lire: 2, s1: 'pou' }),
  W('poussin', '🐤', 'm', 'p', 'p', 'pou-ssin', { lire: 2, dit: ['pou', 'sin'] }),
  W('pantalon', '👖', 'm', 'p', 'p', 'pan-ta-lon'),
  W('tortue', '🐢', 'f', 't', 't', 'tor-tue', { dit: ['tor', 'tu'] }),
  W('tomate', '🍅', 'f', 't', 't', null, { lire: 1, s1: 'to' }),
  W('train', '🚂', 'm', 't', 't', 'train', { lire: 2 }),
  W('tambour', '🥁', 'm', 't', 't', 'tam-bour', { dit: ['tan', 'bour'] }),
  W('robot', '🤖', 'm', 'r', 'r', 'ro-bot', { lire: 1, dit: ['ro', 'bo'] }),
  W('renard', '🦊', 'm', 'r', 'r', 're-nard', { lire: 2, dit: ['reu', 'nar'] }),
  W('requin', '🦈', 'm', 'r', 'r', 're-quin', { lire: 2, dit: ['reu', 'kin'] }),
  W('robe', '👗', 'f', 'r', 'r', null, { lire: 1 }),
  W('nez', '👃', 'm', 'n', 'n', 'nez', { pl: 'nez' }),
  W('nid', '🪺', 'm', 'n', 'n', 'nid'),
  W('nuage', '☁️', 'm', 'n', 'n', null),
  W('chat', '🐱', 'm', 'ch', 'ch', 'chat', { lire: 2 }),
  W('chien', '🐶', 'm', 'ch', 'ch', 'chien', { lire: 2 }),
  W('château', '🏰', 'm', 'ch', 'ch', 'châ-teau', { lire: 2, pl: 'châteaux', dit: ['cha', 'to'] }),
  W('chocolat', '🍫', 'm', 'ch', 'ch', 'cho-co-lat', { lire: 2, dit: ['cho', 'co', 'la'] }),
  W('cadeau', '🎁', 'm', 'k', 'c', 'ca-deau', { lire: 2, pl: 'cadeaux', dit: ['ca', 'do'] }),
  W('canard', '🦆', 'm', 'k', 'c', 'ca-nard', { lire: 2, dit: ['ca', 'nar'] }),
  W('cochon', '🐷', 'm', 'k', 'c', 'co-chon', { lire: 2 }),
  W('koala', '🐨', 'm', 'k', 'k', 'ko-a-la'),
  W('kangourou', '🦘', 'm', 'k', 'k', 'kan-gou-rou', { dit: ['kan', 'gou', 'rou'] }),
  W('gâteau', '🎂', 'm', 'g', 'g', 'gâ-teau', { lire: 2, pl: 'gâteaux', dit: ['ga', 'to'] }),
  W('dé', '🎲', 'm', 'd', 'd', 'dé', { lire: 1 }),
  W('dauphin', '🐬', 'm', 'd', 'd', 'dau-phin', { dit: ['do', 'fin'] }),
  W('dinosaure', '🦕', 'm', 'd', 'd', null, { s1: 'di' }),
  W('ananas', '🍍', 'm', 'a', 'a', 'a-na-nas', { lire: 1, pl: 'ananas', dit: ['a', 'na', 'nasse'] }),
  W('abeille', '🐝', 'f', 'a', 'a', null),
  W('arbre', '🌳', 'm', 'a', 'a', null),
  W('avion', '✈️', 'm', 'a', 'a', null),
  W('éléphant', '🐘', 'm', 'é', 'é', 'é-lé-phant', { dit: ['é', 'lé', 'fan'] }),
  W('écureuil', '🐿️', 'm', 'é', 'é', 'é-cu-reuil', { dit: ['é', 'ku', 'reuye'] }),
  W('étoile', '⭐', 'f', 'é', 'é', null),
  W('orange', '🍊', 'f', 'o', 'o', null),
  W('olive', '🫒', 'f', 'o', 'o', null, { lire: 1 }),
  W('ordinateur', '💻', 'm', 'o', 'o', 'or-di-na-teur'),
  W('île', '🏝️', 'f', 'i', 'i', null),
  W('zèbre', '🦓', 'm', 'z', 'z', null),
  W('girafe', '🦒', 'f', 'j', null, null),
  W('cerise', '🍒', 'f', 's', null, null),
];
// Première syllabe écrite (pour le jeu « première syllabe ») : celle de syl, ou s1 si le compte varie
WORDS.forEach((w) => { w.s1 = w.s1 || (w.syl && w.syl.length > 1 ? w.syl[0] : null); w.dit = w.dit || w.syl; });

const art = (w) => (w.g === 'f' ? 'une' : 'un');
const plur = (w) => w.pl || `${w.m}s`;
const pic = (w, cls = '') => `<span class="pic-emoji ${cls}">${w.e}</span>`;
const picOpt = (w, correct) => ({ key: w.m, html: `<span class="opt-pic">${pic(w)}</span>`, correct, say: w.m });
const word = (s, cls = '') => `<span class="cp-word ${cls}">${s}</span>`;
const stageWord = (w) => `<div class="cp-pic">${pic(w)}</div>`;

// ---------- Les sons ----------

function memeSon() {
  const sons = [...new Set(WORDS.map((w) => w.son))].filter((s) => WORDS.filter((w) => w.son === s).length >= 2);
  const son = pick(sons);
  const [ref, good] = shuffle(WORDS.filter((w) => w.son === son));
  const others = shuffle(WORDS.filter((w) => w.son !== son)).filter((w, i, a) => a.findIndex((x) => x.son === w.son) === i).slice(0, 3);
  return {
    say: `Quelle image commence par le même son que : ${ref.m} ?`,
    goal: `Même premier son que <b>${ref.m}</b> ${ref.e}`,
    stage: stageWord(ref),
    audio: ref.m,
    layout: 'pics', optSay: true,
    options: shuffle([picOpt(good, true), ...others.map((o) => picOpt(o, false))]),
    answer: good.m,
    good: { html: `<b>${ref.m}</b> et <b>${good.m}</b> commencent par le même son !`, say: `${ref.m}, ${good.m}. Ils commencent par le même son.` },
    hint: (k) => ({ html: `Ça, c'est <b>${k}</b>.<br>Écoute bien le début : <b>${ref.m}</b>…`, say: `Ça, c'est ${k}. ${k}, ${ref.m}. Ça ne commence pas pareil.` }),
  };
}

const LETTERS = ['a', 'b', 'c', 'ch', 'd', 'é', 'f', 'g', 'i', 'k', 'l', 'm', 'n', 'o', 'p', 'r', 's', 't', 'v', 'z'];
const SAME_SOUND = { c: 'k', k: 'c' };
const letterHTML = (l) => `<span class="cp-letter">${l}<small>${l.toUpperCase()}</small></span>`;

function premiereLettre() {
  const w = pick(WORDS.filter((x) => x.l));
  const wrong = shuffle(LETTERS.filter((l) => l !== w.l && l !== SAME_SOUND[w.l])).slice(0, 3);
  const debut = w.dit?.[0] || w.s1 || w.m;
  return {
    say: `Par quelle lettre commence le mot : ${w.m} ?`,
    goal: `Par quelle lettre commence <b>${w.m}</b> ?`,
    stage: stageWord(w),
    audio: w.m,
    options: shuffle([w.l, ...wrong]).map((l) => ({ key: l, html: letterHTML(l), correct: l === w.l })),
    answer: w.l,
    good: { html: `<b>${w.m}</b> commence par <b>${w.l}</b> : <b>${w.l}</b>${w.m.slice(w.l.length)}`, say: `${w.m} commence par la lettre ${w.l === 'ch' ? 'c h' : w.l}.` },
    hint: () => ({ html: `Écoute bien le début du mot : <b>${w.m}</b>…`, say: `Écoute bien le début : ${debut}… ${w.m}.` }),
  };
}

function compterSyllabes() {
  const w = pick(WORDS.filter((x) => x.syl));
  const n = w.syl.length;
  const claps = (k) => `<span class="cp-claps"><b>${k}</b>${'👏'.repeat(k)}</span>`;
  return {
    say: `Combien de syllabes entends-tu dans : ${w.m} ? Frappe dans tes mains.`,
    goal: `Combien de syllabes dans <b>${w.m}</b> ? 👏`,
    stage: stageWord(w),
    audio: w.m,
    options: [1, 2, 3, 4].map((k) => ({ key: String(k), html: claps(k), correct: k === n })),
    answer: String(n),
    good: { html: `<span class="cp-syl">${w.syl.map((s) => `<i>${s}</i>`).join('')}</span><br><b>${n}</b> syllabe${n > 1 ? 's' : ''} !`, say: `${w.dit.join(', ')}. ${n} syllabe${n > 1 ? 's' : ''}.` },
    hint: () => ({ html: 'Dis le mot doucement en frappant dans tes mains à chaque morceau 👏', say: `Dis le mot doucement, en frappant dans tes mains. ${w.m}.` }),
  };
}

// Pour lire des syllabes proches : même consonne avec une autre voyelle, ou même voyelle avec une autre consonne
const VOW = ['a', 'i', 'o', 'u', 'é', 'ou', 'on', 'an'];
const CONS = ['b', 'ch', 'd', 'f', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v'];
// Deux syllabes qui se prononcent pareil (ca/ka, dau/do, tam/tan…) ne peuvent pas être une bonne et une mauvaise réponse
const sound = (s) => s.replace(/^c(?=[aou])/, 'k').replace(/^qu/, 'k').replace(/â/g, 'a').replace(/^rh/, 'r')
  .replace(/eau|au/g, 'o').replace(/[ae][mn]$/, 'an').replace(/ai|ê/g, 'è');
function premiereSyllabe() {
  const w = pick(WORDS.filter((x) => x.s1 && x.s1.length >= 2));
  const s = w.s1;
  const m = s.match(/^(ch|[bcdfgklmnprstvz])(.+)$/);
  const pool = new Set();
  if (m) {
    VOW.forEach((v) => pool.add(m[1] + v));
    CONS.forEach((c) => pool.add(c + m[2]));
  }
  WORDS.forEach((x) => x.s1 && pool.add(x.s1));
  const wrong = shuffle([...pool].filter((x) => sound(x) !== sound(s) && x !== s));
  // de préférence des syllabes qui se ressemblent (même début ou même fin)
  wrong.sort((a, b) => (b[0] === s[0]) + (b.slice(-1) === s.slice(-1)) - ((a[0] === s[0]) + (a.slice(-1) === s.slice(-1))));
  const opts = shuffle([s, ...wrong.slice(0, 3)]);
  return {
    say: `Quelle est la première syllabe de : ${w.m} ?`,
    goal: `La première syllabe de <b>${w.m}</b> ?`,
    stage: stageWord(w),
    audio: w.m,
    options: opts.map((x) => ({ key: x, html: word(x, 'cp-word--opt'), correct: x === s })),
    answer: s,
    good: { html: `<b>${s}</b> comme dans <b>${s}</b>${w.m.slice(s.length)}`, say: `${w.dit?.[0] || s}, comme dans ${w.m}.` },
    hint: (k) => ({ html: `Ça, c'est <b>${k}</b>.<br>Écoute le début du mot : <b>${w.m}</b>…`, say: `Écoute le début du mot : ${w.m}.` }),
  };
}

// ---------- Je lis ----------

function lireMot(level) {
  return () => {
    const pool = WORDS.filter((x) => x.lire === level);
    const w = pick(pool);
    // pièges : des mots qui commencent pareil, pour obliger à lire jusqu'au bout
    const near = shuffle(WORDS.filter((x) => x !== w && x.lire && x.m[0] === w.m[0]));
    const far = shuffle(WORDS.filter((x) => x !== w && x.lire && x.m[0] !== w.m[0]));
    const others = [...near.slice(0, 2), ...far].slice(0, 3);
    return {
      say: 'Lis le mot, et touche la bonne image.',
      goal: 'Lis le mot et touche la bonne image 👀',
      stage: `<div class="cp-big">${word(w.m, 'cp-word--read')}</div>`,
      layout: 'pics',
      options: shuffle([picOpt(w, true), ...others.map((o) => picOpt(o, false))]),
      answer: w.m,
      good: { html: `<b>${w.m}</b> ${w.e}`, say: `${w.m}.` },
      hint: (k) => ({ html: `Ça, c'est <b>${k}</b>.<br>Lis le mot doucement, une syllabe après l'autre.`, say: `Ça, c'est ${k}. Lis le mot doucement, une syllabe après l'autre.` }),
    };
  };
}

export const MOTS_OUTILS = [
  ['le', 'Le chat dort.'], ['la', 'La lune brille.'], ['les', 'Les enfants jouent.'], ['un', 'Un oiseau chante.'],
  ['une', 'Une fleur pousse.'], ['des', 'Des amis arrivent.'], ['et', 'Le chat et le chien.'], ['il', 'Il fait beau.'],
  ['elle', 'Elle danse.'], ['dans', 'Le poisson est dans l\'eau.'], ['sur', 'Le livre est sur la table.'],
  ['sous', 'Le chat dort sous le lit.'], ['avec', 'Je joue avec Mahana.'], ['pour', 'Un cadeau pour toi.'],
  ['je', 'Je mange une pomme.'], ['tu', 'Tu chantes bien.'], ['on', 'On va au parc.'], ['nous', 'Nous allons à l\'école.'],
  ['qui', 'Qui est là ?'], ['pas', 'Je ne dors pas.'], ['mais', 'Il pleut, mais je joue.'], ['très', 'Mahana est très gentil.'],
];

function motsOutils() {
  const [m, ex] = pick(MOTS_OUTILS);
  const near = shuffle(MOTS_OUTILS.filter(([x]) => x !== m && (x[0] === m[0] || x.length === m.length)));
  const far = shuffle(MOTS_OUTILS.filter(([x]) => x !== m && !near.some(([y]) => y === x)));
  const opts = shuffle([m, ...[...near.slice(0, 2), ...far].slice(0, 3).map(([x]) => x)]);
  return {
    say: `Touche le mot : ${m}. ${ex}`,
    goal: 'Écoute et touche le bon mot 👂',
    stage: '',
    audio: `${m}. ${ex}`,
    big: true,
    options: opts.map((x) => ({ key: x, html: word(x, 'cp-word--opt'), correct: x === m })),
    answer: m,
    good: { html: `<b>${m}</b> : ${ex.replace(new RegExp(`(^|[^a-zà-ÿ])(${m})(?![a-zà-ÿ])`, 'i'), '$1<u>$2</u>')}`, say: `${m}. ${ex}` },
    hint: (k) => ({ html: `Ça, c'est <b>${k}</b>.`, say: `Ça, c'est ${k}. Écoute encore : ${m}.` }),
  };
}

// ---------- Un, une, des ----------

function unUne() {
  const w = pick(WORDS.filter((x) => !/^[aeiouéèêîh]/.test(x.m)));
  const a = art(w);
  return {
    say: `On dit un, ou une : ${w.m} ?`,
    goal: `<b>Un</b> ou <b>une</b> ?`,
    stage: `${stageWord(w)}<div class="cp-sentence"><span class="blank">?</span> ${w.m}</div>`,
    audio: w.m,
    layout: 'two',
    options: ['un', 'une'].map((x) => ({ key: x, html: word(x, 'cp-word--opt'), correct: x === a })),
    answer: a, fill: a,
    good: { html: `<b>${a} ${w.m}</b>`, say: `${a} ${w.m}.` },
    hint: () => ({ html: '', say: '' }),
  };
}

function unDes() {
  const w = pick(WORDS.filter((x) => plur(x) !== x.m));
  const many = Math.random() < 0.5;
  const n = many ? rand(2, 4) : 1;
  const a = art(w);
  const ans = many ? 'des' : a;
  const shown = many ? `des ${plur(w).slice(0, w.m.length)}<u>${plur(w).slice(w.m.length)}</u>` : `${a} ${w.m}`;
  return {
    say: `Regarde bien. ${a === 'un' ? 'Un' : 'Une'}, ou des ?`,
    goal: `Un seul ou plusieurs ?`,
    stage: `<div class="cp-pic cp-pic--many">${pic(w).repeat(n)}</div><div class="cp-sentence"><span class="blank">?</span> ${many ? plur(w) : w.m}</div>`,
    layout: 'two',
    options: [a, 'des'].map((x) => ({ key: x, html: word(x, 'cp-word--opt'), correct: x === ans })),
    answer: ans, fill: ans,
    good: {
      html: `<b>${shown}</b>${many ? `<br><small>Plusieurs : on ajoute un <b>${plur(w).slice(-1)}</b> qu'on n'entend pas !</small>` : ''}`,
      say: many ? `${n} ${plur(w)}. Des ${plur(w)}. On ajoute un ${plur(w).slice(-1) === 'x' ? 'x' : 's'} qu'on n'entend pas.` : `${a} ${w.m}.`,
    },
    hint: () => ({ html: '', say: '' }),
  };
}

// ---------- Niveaux ----------

const L = (id, chapter, emoji, title, subtitle, make, intro, example = '') => ({ id: `cp-fr-${id}`, chapter, emoji, title, subtitle, make, intro, example });
const ex = (...ws) => `<div class="cp-examples">${ws.map((m) => { const w = WORDS.find((x) => x.m === m); return `<span>${w.e}<b>${w.m}</b></span>`; }).join('')}</div>`;

export const LEVELS = [
  L('meme-son', 'sons', '👂', 'Le même son', 'le premier son d\'un mot', memeSon,
    'Écoute bien le <b>début</b> des mots. <b>moto</b> et <b>maison</b> commencent par le même son : <b>mmm</b> !<br>Touche 🔊 sur une image pour entendre son nom.',
    ex('moto', 'maison', 'mouton')),
  L('lettre', 'sons', '🔤', 'La première lettre', 'quelle lettre fait ce son ?', premiereLettre,
    'Chaque son s\'écrit avec une lettre, ou parfois deux : <b>s</b> comme <b>soleil</b>, <b>ch</b> comme <b>chat</b>.',
    ex('soleil', 'chat', 'vélo')),
  L('syllabes', 'sons', '👏', 'Compter les syllabes', 'frapper dans ses mains', compterSyllabes,
    'Un mot se découpe en <b>syllabes</b>, comme des petits morceaux. On frappe dans les mains à chaque morceau :<br><b>la</b> 👏 <b>pin</b> 👏 : 2 syllabes !',
    '<div class="cp-syl"><i>pa</i><i>pi</i><i>llon</i></div>'),
  L('syllabe', 'sons', '🧩', 'La première syllabe', 'le premier morceau du mot', premiereSyllabe,
    'La <b>première syllabe</b>, c\'est le premier morceau du mot : <b>la</b>pin, <b>mo</b>to, <b>ca</b>deau.',
    ex('lapin', 'moto', 'cadeau')),

  L('lire-1', 'lire', '📖', 'Je lis des mots', 'des mots faciles', lireMot(1),
    'Lis le mot tout seul, comme un grand ! Prends ton temps : une syllabe après l\'autre.',
    ex('moto', 'vélo', 'lune')),
  L('lire-2', 'lire', '📚', 'Je lis encore', 'avec ou, on, ch, eau…', lireMot(2),
    'Ces mots ont des sons écrits avec plusieurs lettres : <b>ou</b> (loup), <b>on</b> (mouton), <b>ch</b> (chat), <b>eau</b> (bateau).',
    ex('loup', 'mouton', 'chat', 'bateau')),
  L('mots-outils', 'lire', '🪄', 'Les mots-outils', 'le, la, dans, avec…', motsOutils,
    'Les <b>mots-outils</b> sont des petits mots qu\'on voit partout : <b>le</b>, <b>la</b>, <b>et</b>, <b>dans</b>, <b>avec</b>… On les reconnaît d\'un coup d\'œil !',
    `<div class="cp-words">${MOTS_OUTILS.slice(0, 12).map(([m]) => `<span>${m}</span>`).join('')}</div>`),

  L('un-une', 'petits-mots', '🎀', 'Un ou une ?', 'un chat, une pomme', unUne,
    'On dit <b>un</b> chat, mais <b>une</b> pomme. Écoute ce qui sonne juste !',
    ex('chat', 'pomme')),
  L('un-des', 'petits-mots', '🍓', 'Un ou des ?', 'un seul ou plusieurs', unDes,
    'Un seul : <b>un</b> chat. Plusieurs : <b>des</b> chat<b>s</b>.<br>Quand il y en a plusieurs, on écrit souvent un <b>s</b> à la fin… mais on ne l\'entend pas !',
    '<div class="cp-examples"><span>🐱<b>un chat</b></span><span>🐱🐱🐱<b>des chats</b></span></div>'),
];
