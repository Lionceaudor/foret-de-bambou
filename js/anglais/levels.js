// Le Sentier de la Découverte (anglais) : vocabulaire, chapitres et niveaux.
import { bodyPic } from './body.js';

const emo = (e) => `<span class="pic-emoji">${e}</span>`;
const num = (n) => `<span class="pic-num">${n}</span>`;
const blob = (c) => `<svg class="pic-blob" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 8 C72 6 92 22 90 46 C94 70 76 92 52 90 C28 94 8 76 10 52 C6 28 26 10 50 8 Z" fill="${c}" stroke="${c === '#ffffff' ? '#cfc6bb' : 'rgba(0,0,0,.12)'}" stroke-width="4"/></svg>`;

// ---------- Vocabulaire ----------
// en : le mot ; fr : la traduction (montrée dans la leçon) ; pic() : l'image ; pl / plPic() : le pluriel

const BODY = [
  { en: 'head', fr: 'la tête' },
  { en: 'neck', fr: 'le cou' },
  { en: 'back', fr: 'le dos' },
  { en: 'stomach', fr: 'le ventre' },
  { en: 'arm', fr: 'le bras', pl: 'arms' },
  { en: 'hand', fr: 'la main', pl: 'hands' },
  { en: 'leg', fr: 'la jambe', pl: 'legs' },
  { en: 'foot', fr: 'le pied', pl: 'feet' },
  { en: 'finger', fr: 'le doigt', pl: 'fingers' },
  { en: 'toe', fr: "l'orteil", pl: 'toes' },
].map((w) => ({ ...w, pic: () => bodyPic(w.en), plPic: w.pl && (() => bodyPic(w.pl)) }));

const NUMBER_WORDS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
const NUMBERS = NUMBER_WORDS.map((en, i) => ({ en, n: i + 1, pic: () => num(i + 1) }));

const COLOURS = [
  ['red', 'rouge', '#e53935'], ['blue', 'bleu', '#1e6fd9'], ['yellow', 'jaune', '#fdd835'], ['green', 'vert', '#43a047'],
  ['orange', 'orange', '#fb8c00'], ['purple', 'violet', '#8e44ad'], ['pink', 'rose', '#f48fb1'], ['brown', 'marron', '#8d5a3b'],
  ['black', 'noir', '#222222'], ['white', 'blanc', '#ffffff'], ['grey', 'gris', '#9e9e9e'],
].map(([en, fr, c]) => ({ en, fr, c, pic: () => blob(c) }));

// Objets d'une seule couleur, pour « What colour is it? »
const THINGS = [
  ['🍎', 'red'], ['🍓', 'red'], ['🍅', 'red'], ['🐳', 'blue'], ['🫐', 'blue'], ['🍌', 'yellow'], ['🌻', 'yellow'], ['🐥', 'yellow'],
  ['🐸', 'green'], ['🥦', 'green'], ['🍀', 'green'], ['🥕', 'orange'], ['🍊', 'orange'], ['🎃', 'orange'], ['🍇', 'purple'],
  ['🍆', 'purple'], ['🐷', 'pink'], ['🌸', 'pink'], ['🐻', 'brown'], ['🌰', 'brown'], ['🎱', 'black'], ['🐈‍⬛', 'black'],
  ['☁️', 'white'], ['🥛', 'white'], ['🐘', 'grey'], ['🐭', 'grey'],
];

const ANIMALS = [
  ['dog', 'le chien', '🐶'], ['cat', 'le chat', '🐱'], ['bird', "l'oiseau", '🐦'], ['fish', 'le poisson', '🐟'],
  ['rabbit', 'le lapin', '🐰'], ['horse', 'le cheval', '🐴'], ['cow', 'la vache', '🐮'], ['pig', 'le cochon', '🐷'],
  ['sheep', 'le mouton', '🐑'], ['duck', 'le canard', '🦆'], ['mouse', 'la souris', '🐭'], ['frog', 'la grenouille', '🐸'],
  ['lion', 'le lion', '🦁'], ['elephant', "l'éléphant", '🐘'], ['monkey', 'le singe', '🐵'], ['bear', "l'ours", '🐻'],
].map(([en, fr, e]) => ({ en, fr, pic: () => emo(e) }));

export const article = (w) => (/^[aeiou]/.test(w) ? 'an' : 'a');

// ---------- Chapitres et niveaux ----------

export const CHAPTERS = [
  { id: 'body', emoji: '🧒', title: 'My body', subtitle: 'Les parties du corps' },
  { id: 'numbers', emoji: '🔢', title: 'Numbers', subtitle: 'Les nombres de 1 à 20' },
  { id: 'colours', emoji: '🎨', title: 'Colours', subtitle: 'Les couleurs' },
  { id: 'animals', emoji: '🐾', title: 'Animals', subtitle: 'Les animaux' },
];

const LISTEN_TIP = 'Astuce de Mahana : répète chaque mot à voix haute, comme un vrai Anglais ! 🇬🇧';

// Les 4 premiers niveaux de chaque chapitre se ressemblent : découvrir, écouter, lire, memory
function basics(ch, words, emoji, label) {
  return [
    { id: `en-${ch}-1`, chapter: ch, emoji: '👂', title: 'Je découvre', subtitle: label, words, game: 'quiz', types: ['listen'], n: 2,
      intro: 'Touche chaque image pour entendre le mot en anglais 🔊', tip: LISTEN_TIP },
    { id: `en-${ch}-2`, chapter: ch, emoji: '🎧', title: "J'écoute", subtitle: label, words, game: 'quiz', types: ['listen'], n: 4,
      intro: 'Écoute bien chaque mot avant de jouer !' },
    { id: `en-${ch}-3`, chapter: ch, emoji: '📖', title: 'Je lis', subtitle: label, words, game: 'quiz', types: ['readpic', 'readword'], n: 4,
      intro: 'Regarde bien comment chaque mot s\'écrit 👀' },
    { id: `en-${ch}-4`, chapter: ch, emoji, title: 'Memory', subtitle: label, words, game: 'memory',
      intro: 'Retiens bien les mots : tu vas devoir retrouver les paires mot + image !' },
  ];
}

const B = (id) => `en-body-${id}`;
export const LEVELS = [
  // My body
  ...basics('body', BODY, '🃏', 'les parties du corps'),
  { id: B(5), chapter: 'body', emoji: '👆', title: 'Show me!', subtitle: '« Can you show me your… ? »', words: BODY.filter((w) => w.en !== 'back'), game: 'point',
    intro: 'Mahana va te demander de montrer une partie du corps.',
    phrases: [['Can you show me your head?', 'Peux-tu me montrer ta tête ?']],
    tip: 'Astuce de Mahana : écoute bien le dernier mot de la question !' },
  { id: B(6), chapter: 'body', emoji: '✋', title: 'Un ou plusieurs ?', subtitle: 'hand ou hands ?', words: BODY.filter((w) => w.pl), game: 'quiz', types: ['plural'], plural: true,
    intro: 'En anglais, pour dire « plusieurs », on ajoute souvent un <b>s</b> : <b>hand → hands</b>.<br>Attention, un mot fait exception : <b>foot → feet</b> !' },
  { id: B(7), chapter: 'body', emoji: '💬', title: 'This is my…', subtitle: '« This is my… »', words: BODY, game: 'quiz', types: ['sentence'], n: 4,
    intro: 'Pour montrer une partie de son corps, on dit <b>This is my…</b>',
    phrases: [['This is my head.', "C'est ma tête."], ['This is my hand.', "C'est ma main."]] },

  // Numbers
  { id: 'en-numbers-1', chapter: 'numbers', emoji: '👂', title: 'Je découvre', subtitle: 'les nombres de 1 à 10', words: NUMBERS.slice(0, 10), game: 'quiz', types: ['listen'], n: 2,
    intro: 'Touche chaque nombre pour l\'entendre en anglais 🔊', tip: LISTEN_TIP },
  { id: 'en-numbers-2', chapter: 'numbers', emoji: '🎧', title: "J'écoute", subtitle: 'les nombres de 1 à 10', words: NUMBERS.slice(0, 10), game: 'quiz', types: ['listen'], n: 4,
    intro: 'Écoute bien chaque nombre avant de jouer !' },
  { id: 'en-numbers-3', chapter: 'numbers', emoji: '🔟', title: 'De 11 à 20', subtitle: 'les nombres de 11 à 20', words: NUMBERS.slice(10), game: 'quiz', types: ['listen'], n: 3,
    intro: 'De 13 à 19, les nombres finissent par <b>-teen</b> : thir<b>teen</b>, four<b>teen</b>…',
    tip: 'Astuce de Mahana : eleven (11) et twelve (12) ne suivent pas la règle, il faut les retenir !' },
  { id: 'en-numbers-4', chapter: 'numbers', emoji: '📖', title: 'Je lis', subtitle: 'les nombres de 1 à 20', words: NUMBERS, game: 'quiz', types: ['readpic', 'readword'], n: 4,
    intro: 'Regarde bien comment chaque nombre s\'écrit 👀' },
  { id: 'en-numbers-5', chapter: 'numbers', emoji: '🃏', title: 'Memory', subtitle: 'les nombres de 1 à 20', words: NUMBERS, game: 'memory',
    intro: 'Retrouve les paires : le nombre + son nom en anglais !' },
  { id: 'en-numbers-6', chapter: 'numbers', emoji: '🧮', title: 'How many?', subtitle: '« How many? »', words: NUMBERS.slice(0, 12), game: 'quiz', types: ['count'], n: 4,
    intro: '<b>How many?</b> veut dire « Combien ? ». Compte bien, puis réponds en anglais !',
    phrases: [['How many?', 'Combien ?']] },

  // Colours
  ...basics('colours', COLOURS, '🃏', 'les couleurs'),
  { id: 'en-colours-5', chapter: 'colours', emoji: '🍎', title: 'What colour is it?', subtitle: '« What colour is it? »', words: COLOURS, things: THINGS, game: 'quiz', types: ['colourof'], n: 4,
    intro: '<b>What colour is it?</b> veut dire « De quelle couleur est-ce ? ».<br>On répond : <b>It\'s red!</b>',
    phrases: [['What colour is it?', 'De quelle couleur est-ce ?'], ["It's red!", "C'est rouge !"]] },

  // Animals
  ...basics('animals', ANIMALS, '🃏', 'les animaux'),
  { id: 'en-animals-5', chapter: 'animals', emoji: '❓', title: "What's this?", subtitle: "« What's this? »", words: ANIMALS, game: 'quiz', types: ['whatsthis'], n: 4,
    intro: '<b>What\'s this?</b> veut dire « Qu\'est-ce que c\'est ? ». On répond : <b>It\'s a dog.</b><br>Devant a, e, i, o, u, on dit <b>an</b> : <b>an elephant</b>.',
    phrases: [["What's this?", "Qu'est-ce que c'est ?"], ["It's a dog.", "C'est un chien."], ["It's an elephant.", "C'est un éléphant."]] },
];
