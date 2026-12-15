// La Prairie des Nombres (maths CP) : chapitres, niveaux et fabrication des questions.
// D'après le programme de mathématiques du cycle 2 (2024), attendus du CP.
import { enLettres, rand, pick, shuffle, blocks, collection, dots } from './pics.js';

export const CHAPTERS = [
  { id: 'nombres', emoji: '🔢', title: 'Les nombres', subtitle: 'Compter, lire et comparer' },
  { id: 'calcul', emoji: '➕', title: 'Calculer', subtitle: 'Additions, doubles et problèmes' },
];

const num = (n) => `<span class="cp-num">${n}</span>`;
const big = (html) => `<div class="cp-big">${html}</div>`;
const plural = (n, s, p) => (n > 1 ? p : s);

// 4 réponses différentes (dont la bonne), entre min et max : d'abord les pièges choisis, puis les voisins
function numOptions(answer, traps = [], min = 0, max = 100) {
  const set = [answer];
  const add = (v) => { if (Number.isInteger(v) && v >= min && v <= max && !set.includes(v) && set.length < 4) set.push(v); };
  shuffle(traps).forEach(add);
  [1, -1, 2, -2, 10, -10, 3, -3].forEach((k) => add(answer + k));
  return shuffle(set).map((v) => ({ key: String(v), html: num(v), correct: v === answer }));
}

// Une dizaine = une barre de dix cubes
const dizaines = (n) => {
  const d = Math.floor(n / 10), u = n % 10;
  return `${d} ${plural(d, 'dizaine', 'dizaines')} et ${u} ${plural(u, 'unité', 'unités')}`;
};

const OBJECTS = [
  ['🍎', 'pommes'], ['⭐', 'étoiles'], ['🐟', 'poissons'], ['🌸', 'fleurs'], ['🐞', 'coccinelles'],
  ['🎈', 'ballons'], ['🍪', 'biscuits'], ['🦆', 'canards'], ['🍓', 'fraises'], ['🐝', 'abeilles'],
];

// ---------- Les nombres ----------

function compter() {
  const n = rand(4, 20);
  const [e, name] = pick(OBJECTS);
  const de = /^[aeiouéèh]/.test(name) ? `d'${name}` : `de ${name}`;
  return {
    say: `Combien y a-t-il ${de} ?`,
    goal: `Combien y a-t-il ${de} ?`,
    stage: collection(n, e),
    options: numOptions(n, [n + 5, n - 5], 1, 30),
    answer: String(n),
    good: { html: `Il y a <b>${n}</b> ${name}.`, say: `Il y a ${n} ${name}.` },
    hint: () => ({ html: 'Compte en touchant chaque objet avec ton doigt.<br>Chaque ligne en a <b>5</b> !', say: 'Compte en touchant chaque objet avec ton doigt. Chaque ligne en a 5.' }),
  };
}

// 23 ≠ 32 : on choisit des nombres dont les deux chiffres sont différents, pour piéger l'inversion
function twoDigits(maxTens = 5) {
  for (;;) {
    const d = rand(1, maxTens), u = rand(1, 9);
    if (d !== u) return [d, u];
  }
}

function dizainesUnites() {
  const [d, u] = twoDigits();
  const n = d * 10 + u, swap = u * 10 + d;
  if (Math.random() < 0.5) {
    return {
      say: 'Combien y a-t-il de cubes ? Compte les dizaines, puis les unités.',
      goal: 'Combien de cubes ? Les barres sont des dizaines.',
      stage: blocks(d, u),
      options: numOptions(n, [swap, n + 10, n - 10, d + u]),
      answer: String(n),
      good: { html: `${dizaines(n)}, ça fait <b>${n}</b>.`, say: `${dizaines(n)}, ça fait ${n}.` },
      hint: (w) => ({ html: `Une barre, c'est <b>10</b> cubes.<br>Compte les barres : 10, 20, 30… puis les cubes jaunes.${Number(w) === swap ? `<br><b>${swap}</b>, ce serait ${dizaines(swap)} !` : ''}`,
        say: `Une barre, c'est 10 cubes. Compte les barres de 10 en 10, puis les cubes jaunes.` }),
    };
  }
  const opt = (dd, uu) => ({ key: String(dd * 10 + uu), html: `<span class="opt-pic">${blocks(dd, uu, 'blocks--opt')}</span>`, correct: dd === d && uu === u, say: String(dd * 10 + uu) });
  const others = [[u, d], [d + (d < 5 ? 1 : -1), u], [d, u === 9 ? 8 : u + 1]];
  return {
    say: `Touche le dessin qui montre ${n}.`,
    short: `${n}.`,
    goal: `Touche le dessin qui montre <b class="cp-inline">${n}</b>`,
    stage: big(num(n)),
    layout: 'pics',
    options: shuffle([opt(d, u), ...others.map(([a, b]) => opt(a, b))]),
    answer: String(n),
    good: { html: `<b>${n}</b>, c'est ${dizaines(n)}.`, say: `${n}, c'est ${dizaines(n)}.` },
    hint: (w) => ({ html: `Ce dessin montre <b>${w}</b>.<br>Dans <b>${n}</b>, le chiffre des dizaines est <b>${d}</b> : il faut <b>${d}</b> barres.`,
      say: `Ce dessin montre ${w}. Dans ${n}, le chiffre des dizaines est ${d} : il faut ${d} barres.` }),
  };
}

function lettres(min, max) {
  return () => {
    const n = rand(min, max);
    const near = [n + 10, n - 10, n + 1, n - 1, Number(String(n).split('').reverse().join(''))];
    if (Math.random() < 0.5) {
      return {
        say: 'Lis le nombre écrit en lettres, et touche le bon nombre.',
        goal: 'Lis le nombre écrit en lettres 👀',
        stage: big(`<span class="cp-word">${enLettres(n)}</span>`),
        options: numOptions(n, near, 0, 99),
        answer: String(n),
        good: { html: `<b>${enLettres(n)}</b>, c'est <b>${n}</b>.`, say: `${n}.` },
        hint: () => ({ html: 'Lis le nombre doucement, morceau par morceau.', say: 'Lis le nombre doucement, morceau par morceau.' }),
      };
    }
    const set = numOptions(n, near, 0, 99);
    return {
      say: `Comment s'écrit ce nombre en lettres ?`,
      goal: 'Comment s\'écrit ce nombre en lettres ?',
      stage: big(num(n)),
      layout: 'words',
      options: set.map((o) => ({ ...o, html: `<span class="cp-word cp-word--opt">${enLettres(Number(o.key))}</span>` })),
      answer: String(n),
      good: { html: `<b>${n}</b> s'écrit <b>${enLettres(n)}</b>.`, say: `${n}.` },
      hint: (w) => ({ html: `Ça, c'est <b>${w}</b>.<br>Cherche <b>${n}</b> !`, say: `Ça, c'est ${w}. Cherche ${n}.` }),
    };
  };
}

const SIGN_SAY = { '<': 'est plus petit que', '>': 'est plus grand que', '=': 'est égal à' };
function comparer() {
  let a, b;
  const r = Math.random();
  if (r < 0.15) { a = b = rand(5, 99); }
  else if (r < 0.5) { const [d, u] = twoDigits(9); a = d * 10 + u; b = u * 10 + d; }
  else if (r < 0.75) { const d = rand(1, 9); a = d * 10 + rand(0, 9); b = d * 10 + rand(0, 9); if (a === b) b = a + 1; }
  else { a = rand(1, 99); b = rand(1, 99); }
  const sign = a < b ? '<' : a > b ? '>' : '=';
  const ta = Math.floor(a / 10), tb = Math.floor(b / 10);
  return {
    say: `Compare ${a} et ${b}. Choisis le bon signe.`,
    short: `${a} et ${b}.`,
    goal: 'Choisis le bon signe : &lt;, &gt; ou =',
    stage: big(`${num(a)}<span class="blank blank--sign">?</span>${num(b)}`),
    layout: 'three',
    options: ['<', '=', '>'].map((s) => ({ key: s, html: `<span class="cp-sign">${s === '<' ? '&lt;' : s === '>' ? '&gt;' : '='}</span>`, correct: s === sign })),
    answer: sign,
    fill: sign === '<' ? '&lt;' : sign === '>' ? '&gt;' : '=',
    good: { html: `<b>${a} ${sign === '<' ? '&lt;' : sign === '>' ? '&gt;' : '='} ${b}</b> : ${a} ${SIGN_SAY[sign]} ${b}.`, say: `${a} ${SIGN_SAY[sign]} ${b}.` },
    hint: () => (ta !== tb
      ? { html: `Regarde d'abord les dizaines : <b>${ta}</b> et <b>${tb}</b>.<br>La pointe du signe montre toujours le plus petit.`, say: `Regarde d'abord les dizaines : ${ta} et ${tb}. La pointe du signe montre toujours le plus petit.` }
      : { html: `Les dizaines sont pareilles : regarde les unités, <b>${a % 10}</b> et <b>${b % 10}</b>.`, say: `Les dizaines sont pareilles. Regarde les unités : ${a % 10} et ${b % 10}.` }),
  };
}

function avantApres() {
  const kind = pick(['apres', 'apres', 'avant', 'entre']);
  // les passages de dizaine (39 → 40, 60 ← 59) sont les plus utiles à travailler
  const n = Math.random() < 0.4 ? (kind === 'avant' ? rand(1, 9) * 10 : rand(1, 9) * 10 - 1) : rand(2, 98);
  if (kind === 'entre') {
    const a = n - 1, c = n + 1;
    return {
      say: `Quel nombre se trouve entre ${a} et ${c} ?`,
      short: `Entre ${a} et ${c} ?`,
      goal: 'Quel nombre manque ?',
      stage: `<div class="cp-band">${num(a)}<span class="blank">?</span>${num(c)}</div>`,
      options: numOptions(n, [n + 10, n - 10, a, c], 0, 100),
      answer: String(n), fill: n,
      good: { html: `<b>${a}, ${n}, ${c}</b>`, say: `${a}, ${n}, ${c}.` },
      hint: () => ({ html: `Compte à voix haute à partir de <b>${a}</b>.`, say: `Compte à voix haute à partir de ${a}.` }),
    };
  }
  const after = kind === 'apres';
  const ans = after ? n + 1 : n - 1;
  return {
    say: after ? `Quel nombre vient juste après ${n} ?` : `Quel nombre vient juste avant ${n} ?`,
    short: `Juste ${after ? 'après' : 'avant'} ${n} ?`,
    goal: after ? `Juste <b>après</b> ${n} ?` : `Juste <b>avant</b> ${n} ?`,
    stage: `<div class="cp-band">${after ? `${num(n)}<span class="blank">?</span>` : `<span class="blank">?</span>${num(n)}`}</div>`,
    options: numOptions(ans, [after ? n - 1 : n + 1, n + 10, n - 10, after && n % 10 === 9 ? Number(`${Math.floor(n / 10)}10`) : null], 0, 100),
    answer: String(ans), fill: ans,
    good: { html: after ? `Après <b>${n}</b>, il y a <b>${ans}</b>.` : `Avant <b>${n}</b>, il y a <b>${ans}</b>.`, say: after ? `Après ${n}, il y a ${ans}.` : `Avant ${n}, il y a ${ans}.` },
    hint: () => (after
      ? { html: `Juste après, c'est <b>un de plus</b>.${n % 10 === 9 ? '<br>Après 9 unités, on passe à la dizaine suivante !' : ''}`, say: `Juste après, c'est un de plus.${n % 10 === 9 ? ' Après 9 unités, on passe à la dizaine suivante.' : ''}` }
      : { html: `Juste avant, c'est <b>un de moins</b>.${n % 10 === 0 ? '<br>On casse une dizaine : il reste 9 unités.' : ''}`, say: `Juste avant, c'est un de moins.${n % 10 === 0 ? ' On casse une dizaine : il reste 9 unités.' : ''}` }),
  };
}

// ---------- Calculer ----------

// Égalités à trou : A + B = C (A et B de 0 à 10), on cache un des trois nombres
function tables(big) {
  return () => {
    let a, b;
    do { a = rand(big ? 2 : 0, 10); b = rand(big ? 2 : 0, 10); } while (big ? a + b <= 10 : a + b > 10 || a + b < 2);
    const c = a + b;
    const hide = pick(['c', 'c', 'a', 'b']);
    const flip = Math.random() < 0.25; // C = A + B
    const v = { a, b, c };
    const ans = v[hide];
    const show = (k) => (k === hide ? '<span class="blank">?</span>' : num(v[k]));
    const sayK = (k) => (k === hide ? 'combien' : String(v[k]));
    const line = flip ? `${show('c')}<span class="cp-op">=</span>${show('a')}<span class="cp-op">+</span>${show('b')}`
      : `${show('a')}<span class="cp-op">+</span>${show('b')}<span class="cp-op">=</span>${show('c')}`;
    const said = flip ? `${sayK('c')} égale ${sayK('a')} plus ${sayK('b')}` : `${sayK('a')} plus ${sayK('b')} égale ${sayK('c')}`;
    return {
      say: `${said[0].toUpperCase()}${said.slice(1)} ?`,
      goal: 'Trouve le nombre qui manque',
      stage: big ? `<div class="cp-calc">${line}</div>` : `<div class="cp-calc">${line}</div>`,
      options: numOptions(ans, [c, a + b + 1, hide === 'c' ? Math.abs(a - b) : c - ans + 1], 0, 20),
      answer: String(ans), fill: ans,
      good: { html: `<b>${a} + ${b} = ${c}</b>`, say: `${a} plus ${b} égale ${c}.` },
      hint: () => (hide === 'c'
        ? { html: `Pars du plus grand nombre, <b>${Math.max(a, b)}</b>, et avance de <b>${Math.min(a, b)}</b>.`, say: `Pars du plus grand nombre, ${Math.max(a, b)}, et avance de ${Math.min(a, b)}.` }
        : { html: `Combien faut-il ajouter à <b>${hide === 'a' ? b : a}</b> pour arriver à <b>${c}</b> ?<br>Compte sur tes doigts !`, say: `Combien faut-il ajouter à ${hide === 'a' ? b : a} pour arriver à ${c} ? Compte sur tes doigts.` }),
    };
  };
}

const DOUBLES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 20, 30, 40, 50];
const MOITIES = [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 40, 60, 80, 100];

function doubles() {
  const n = pick(DOUBLES), d = 2 * n;
  const reverse = Math.random() < 0.35;
  const pic = n <= 10 ? `<div class="cp-double">${dots(n)}${dots(n, '#7cc576')}</div>` : '';
  return reverse ? {
    say: `Le double de combien égale ${d} ?`,
    goal: `Le double de <b>?</b> = ${d}`,
    stage: `<div class="cp-calc"><span class="cp-txt">double de</span><span class="blank">?</span><span class="cp-op">=</span>${num(d)}</div>`,
    options: numOptions(n, [d, n + 2, n - 2], 0, 100),
    answer: String(n), fill: n,
    good: { html: `Le double de <b>${n}</b>, c'est <b>${d}</b> : ${n} + ${n} = ${d}.`, say: `Le double de ${n}, c'est ${d}. ${n} plus ${n} égale ${d}.` },
    hint: () => ({ html: `Quel nombre, ajouté à lui-même, fait <b>${d}</b> ?`, say: `Quel nombre, ajouté à lui-même, fait ${d} ?` }),
  } : {
    say: `Quel est le double de ${n} ?`,
    goal: `Le double de <b>${n}</b> ?`,
    stage: `<div class="cp-calc"><span class="cp-txt">double de</span>${num(n)}<span class="cp-op">=</span><span class="blank">?</span></div>${pic}`,
    options: numOptions(d, [n, d + 2, d - 2, n + 2], 0, 100),
    answer: String(d), fill: d,
    good: { html: `Le double de <b>${n}</b>, c'est <b>${d}</b> : ${n} + ${n} = ${d}.`, say: `Le double de ${n}, c'est ${d}. ${n} plus ${n} égale ${d}.` },
    hint: () => ({ html: `Le double, c'est <b>deux fois</b> le même nombre : ${n} + ${n}.`, say: `Le double, c'est deux fois le même nombre : ${n} plus ${n}.` }),
  };
}

function moities() {
  const n = pick(MOITIES), m = n / 2;
  const reverse = Math.random() < 0.35;
  const pic = n <= 20 ? `<div class="cp-double">${dots(m)}${dots(m, '#7cc576')}</div>` : '';
  return reverse ? {
    say: `La moitié de combien égale ${m} ?`,
    goal: `La moitié de <b>?</b> = ${m}`,
    stage: `<div class="cp-calc"><span class="cp-txt">moitié de</span><span class="blank">?</span><span class="cp-op">=</span>${num(m)}</div>`,
    options: numOptions(n, [m, n + 2, n - 2], 0, 100),
    answer: String(n), fill: n,
    good: { html: `La moitié de <b>${n}</b>, c'est <b>${m}</b> : ${m} + ${m} = ${n}.`, say: `La moitié de ${n}, c'est ${m}. ${m} plus ${m} égale ${n}.` },
    hint: () => ({ html: `Si la moitié est <b>${m}</b>, le nombre entier, c'est ${m} + ${m}.`, say: `Si la moitié est ${m}, le nombre entier, c'est ${m} plus ${m}.` }),
  } : {
    say: `Quelle est la moitié de ${n} ?`,
    goal: `La moitié de <b>${n}</b> ?`,
    stage: `<div class="cp-calc"><span class="cp-txt">moitié de</span>${num(n)}<span class="cp-op">=</span><span class="blank">?</span></div>`,
    options: numOptions(m, [n, n * 2, m + 2, m - 2], 0, 100),
    answer: String(m), fill: m,
    good: { html: `La moitié de <b>${n}</b>, c'est <b>${m}</b> : ${m} + ${m} = ${n}.${pic}`, say: `La moitié de ${n}, c'est ${m}. ${m} plus ${m} égale ${n}.` },
    hint: () => ({ html: `Partage <b>${n}</b> en deux parts égales.<br>Quel nombre ajouté à lui-même fait ${n} ?`, say: `Partage ${n} en deux parts égales. Quel nombre, ajouté à lui-même, fait ${n} ?` }),
  };
}

function plusMoins10() {
  const plus = Math.random() < 0.5;
  const n = plus ? rand(1, 89) : rand(11, 99);
  const ans = plus ? n + 10 : n - 10;
  const d = Math.floor(n / 10), u = n % 10;
  return {
    say: plus ? `${n} plus 10 ?` : `${n} moins 10 ?`,
    goal: plus ? 'J\'ajoute une dizaine' : 'J\'enlève une dizaine',
    stage: `<div class="cp-calc">${num(n)}<span class="cp-op">${plus ? '+' : '−'}</span>${num(10)}<span class="cp-op">=</span><span class="blank">?</span></div>${n < 60 ? blocks(d, u, 'blocks--small') : ''}`,
    options: numOptions(ans, [plus ? n + 1 : n - 1, plus ? n - 10 : n + 10, ans + 1, ans - 1], 0, 100),
    answer: String(ans), fill: ans,
    good: { html: `<b>${n} ${plus ? '+' : '−'} 10 = ${ans}</b><br>${plus ? 'Une dizaine de plus' : 'Une dizaine de moins'} : seul le chiffre des dizaines change !`,
      say: `${n} ${plus ? 'plus' : 'moins'} 10 égale ${ans}. Seul le chiffre des dizaines change.` },
    hint: () => ({ html: `${n}, c'est ${dizaines(n)}.<br>${plus ? 'Ajoute' : 'Enlève'} <b>une barre</b> : les unités ne bougent pas.`,
      say: `${n}, c'est ${dizaines(n)}. ${plus ? 'Ajoute' : 'Enlève'} une dizaine : les unités ne bougent pas.` }),
  };
}

// Petits problèmes lus à voix haute (ajout, retrait, parties-tout, comparaison, groupes)
const KIDS = [['Léo', 'il'], ['Nina', 'elle'], ['Malik', 'il'], ['Jade', 'elle'], ['Hugo', 'il'], ['Aya', 'elle'], ['Sacha', 'il'], ['Lina', 'elle'], ['Noé', 'il'], ['Inès', 'elle']];
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const PROBLEMS = [
  () => { const [k, il] = pick(KIDS); const a = rand(3, 9), b = rand(2, 8);
    return { e: '🔵', text: `${k} a ${a} billes. ${cap(il)} en gagne ${b}. Combien de billes a ${k} maintenant ?`, ans: a + b, calc: `${a} + ${b} = ${a + b}`, traps: [a, b, Math.abs(a - b)] }; },
  () => { const a = rand(6, 15), b = rand(2, a - 2);
    return { e: '🐦', text: `Il y a ${a} oiseaux sur l'arbre. ${b} oiseaux s'envolent. Combien d'oiseaux reste-t-il sur l'arbre ?`, ans: a - b, calc: `${a} − ${b} = ${a - b}`, traps: [a + b, b, a] }; },
  () => { const a = rand(3, 9), b = rand(3, 9);
    return { e: '🍎', text: `Dans le panier, il y a ${a} pommes rouges et ${b} pommes vertes. Combien de pommes y a-t-il en tout ?`, ans: a + b, calc: `${a} + ${b} = ${a + b}`, traps: [a, b, Math.abs(a - b)] }; },
  () => { const t = rand(8, 16), f = rand(2, t - 3);
    return { e: '🧒', text: `Dans la classe, il y a ${t} enfants. ${f} enfants sont des filles. Combien y a-t-il de garçons ?`, ans: t - f, calc: `${t} − ${f} = ${t - f}`, traps: [t + f, f, t] }; },
  () => { const [k, il] = pick(KIDS); const [k2] = pick(KIDS.filter((x) => x[0] !== k)); const a = rand(4, 10), b = rand(2, 6);
    return { e: '🃏', text: `${k} a ${a} cartes. ${k2} a ${b} cartes de plus que ${k}. Combien de cartes a ${k2} ?`, ans: a + b, calc: `${a} + ${b} = ${a + b}`, traps: [a - b, b, a] }; },
  () => { const n = rand(2, 4), each = rand(2, 5);
    return { e: '🍪', text: `Il y a ${n} assiettes. Sur chaque assiette, il y a ${each} biscuits. Combien de biscuits y a-t-il en tout ?`, ans: n * each, calc: `${Array(n).fill(each).join(' + ')} = ${n * each}`, traps: [n + each, n, each] }; },
  () => { const [k, il] = pick(KIDS); const a = rand(2, 5) * 10, b = rand(1, 9);
    return { e: '🪙', text: `${k} a ${a} euros dans sa tirelire. On lui donne encore ${b} euros. Combien d'euros a ${k} maintenant ?`, ans: a + b, calc: `${a} + ${b} = ${a + b}`, traps: [a + b * 10, a - b, a + b + 10] }; },
];

function probleme() {
  const p = pick(PROBLEMS)();
  return {
    say: p.text,
    goal: 'Écoute le problème 👂',
    stage: `<div class="cp-problem"><span class="cp-problem__e">${p.e}</span><p>${p.text}</p></div>`,
    options: numOptions(p.ans, p.traps, 0, 100),
    answer: String(p.ans),
    good: { html: `<b>${p.calc}</b>`, say: p.calc.replace(/\+/g, 'plus').replace(/−/g, 'moins').replace(/=/g, 'égale') },
    hint: () => ({ html: 'Écoute encore l\'histoire, et imagine-la dans ta tête.<br>On en <b>ajoute</b> ou on en <b>enlève</b> ?', say: `Écoute encore. ${p.text}` }),
  };
}

// ---------- Niveaux ----------

const L = (id, chapter, emoji, title, subtitle, make, intro, example = '', sayIntro = null) => ({ id: `cp-ma-${id}`, chapter, emoji, title, subtitle, make, intro, example, sayIntro });

export const LEVELS = [
  L('compter', 'nombres', '🐞', 'Compter', 'compter jusqu\'à 20', compter,
    'Compte bien chaque objet, un par un. Les objets sont rangés par lignes de <b>5</b> : c\'est plus facile !',
    collection(7, '🍎')),
  L('dizaines', 'nombres', '🧱', 'Dizaines et unités', '23 ou 32 ?', dizainesUnites,
    'Une barre bleue, c\'est une <b>dizaine</b> : 10 cubes. Un cube jaune, c\'est une <b>unité</b>.<br><b>23</b>, c\'est 2 dizaines et 3 unités. <b>32</b>, c\'est 3 dizaines et 2 unités. Ce n\'est pas pareil !',
    `<div class="cp-pair"><figure>${blocks(2, 3, 'blocks--small')}<figcaption>23</figcaption></figure><figure>${blocks(3, 2, 'blocks--small')}<figcaption>32</figcaption></figure></div>`),
  L('lettres-20', 'nombres', '✏️', 'En lettres (1)', 'les nombres jusqu\'à 20', lettres(0, 20),
    'Les nombres s\'écrivent aussi en lettres : <b>12</b> s\'écrit <b>douze</b>.',
    `<div class="cp-words">${[1, 2, 3, 10, 11, 12, 16, 17].map((n) => `<span><b>${n}</b> ${enLettres(n)}</span>`).join('')}</div>`),
  L('lettres-50', 'nombres', '🖊️', 'En lettres (2)', 'les nombres jusqu\'à 50', lettres(17, 50),
    'Après vingt, on assemble les mots avec des traits d\'union : <b>trente-quatre</b>.<br>Pour 21, 31, 41, on dit « et un » : <b>vingt-et-un</b>.',
    `<div class="cp-words">${[20, 21, 25, 30, 34, 40, 41, 50].map((n) => `<span><b>${n}</b> ${enLettres(n)}</span>`).join('')}</div>`),
  L('comparer', 'nombres', '🐊', 'Comparer', '&lt;, &gt; ou = ?', comparer,
    '<b>&lt;</b> veut dire « plus petit que », <b>&gt;</b> veut dire « plus grand que », <b>=</b> veut dire « égal à ».<br>La pointe du signe montre toujours le plus <b>petit</b> nombre. On regarde d\'abord les dizaines !',
    `<div class="cp-calc cp-calc--ex">${num(23)}<span class="cp-sign">&lt;</span>${num(32)}</div>`,
    'Pour comparer deux nombres, il y a trois signes : plus petit que, plus grand que, et égal. La pointe du signe montre toujours le plus petit nombre. On regarde d\'abord les dizaines !'),
  L('voisins', 'nombres', '👣', 'Avant, après', 'les nombres voisins', avantApres,
    'Juste <b>après</b> un nombre, il y a un de plus. Juste <b>avant</b>, il y a un de moins.<br>Attention : après <b>39</b>, il y a <b>40</b> !',
    `<div class="cp-band">${num(38)}${num(39)}${num(40)}${num(41)}</div>`),

  L('tables-10', 'calcul', '➕', 'Additions jusqu\'à 10', '4 + ? = 7', tables(false),
    'Trouve le nombre qui manque. Tu peux compter sur tes doigts !',
    `<div class="cp-calc cp-calc--ex">${num(4)}<span class="cp-op">+</span>${num(3)}<span class="cp-op">=</span>${num(7)}</div>`),
  L('tables-20', 'calcul', '🔟', 'Additions jusqu\'à 20', '8 + ? = 13', tables(true),
    'Astuce : pour <b>8 + 5</b>, on fait d\'abord <b>8 + 2 = 10</b>, puis il reste <b>3</b> : ça fait <b>13</b>.',
    `<div class="cp-calc cp-calc--ex">${num(8)}<span class="cp-op">+</span>${num(5)}<span class="cp-op">=</span>${num(13)}</div>`),
  L('doubles', 'calcul', '👯', 'Les doubles', 'double de 6 = 12', doubles,
    'Le <b>double</b> d\'un nombre, c\'est ce nombre ajouté à lui-même : le double de 6, c\'est 6 + 6 = <b>12</b>.',
    `<div class="cp-double">${dots(6)}${dots(6, '#7cc576')}</div>`),
  L('moities', 'calcul', '🍰', 'Les moitiés', 'moitié de 8 = 4', moities,
    'La <b>moitié</b>, c\'est partager en deux parts égales : la moitié de 8, c\'est <b>4</b>, car 4 + 4 = 8.',
    `<div class="cp-double">${dots(4)}${dots(4, '#7cc576')}</div>`),
  L('dix', 'calcul', '🧱', 'Plus 10, moins 10', '37 + 10 = 47', plusMoins10,
    'Ajouter 10, c\'est ajouter <b>une dizaine</b> : 37 + 10 = <b>47</b>. Enlever 10, c\'est enlever une dizaine : 37 − 10 = <b>27</b>.<br>Seul le chiffre des dizaines change !',
    `<div class="cp-pair"><figure>${blocks(3, 7, 'blocks--small')}<figcaption>37</figcaption></figure><figure>${blocks(4, 7, 'blocks--small')}<figcaption>47</figcaption></figure></div>`),
  L('problemes', 'calcul', '🧩', 'Petits problèmes', 'écouter et calculer', probleme,
    'Mahana va te lire une petite histoire. Écoute bien : est-ce qu\'on <b>ajoute</b> ou est-ce qu\'on <b>enlève</b> ?<br>Tu peux réécouter avec le bouton 🔊.'),
];
