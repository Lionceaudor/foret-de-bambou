// Dessins et outils partagés par les mondes du CP : barres de dizaines, cubes, nombres en lettres.

// Nombres en lettres, orthographe recommandée (traits d'union partout), comme dans le programme : « trente-et-un »
const UNITS = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix',
  'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize'];
const TENS = { 2: 'vingt', 3: 'trente', 4: 'quarante', 5: 'cinquante', 6: 'soixante' };

export function enLettres(n) {
  if (n <= 16) return UNITS[n];
  if (n < 20) return `dix-${UNITS[n - 10]}`;
  if (n === 100) return 'cent';
  const d = Math.floor(n / 10), u = n % 10;
  if (d === 7) return `soixante-${u === 1 ? 'et-onze' : enLettres(10 + u)}`;
  if (d === 8) return u === 0 ? 'quatre-vingts' : `quatre-vingt-${UNITS[u]}`;
  if (d === 9) return `quatre-vingt-${enLettres(10 + u)}`;
  if (u === 0) return TENS[d];
  return `${TENS[d]}-${u === 1 ? 'et-un' : UNITS[u]}`;
}

export const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

// Une barre de dix cubes (une dizaine) et un cube seul (une unité), en flat design
const CUBE = 16;
const bar = (x) => `<g transform="translate(${x} 0)">${Array.from({ length: 10 }, (_, i) =>
  `<rect x="0" y="${i * CUBE}" width="${CUBE}" height="${CUBE}" rx="3" fill="#3a8ee6" stroke="#1d5fae" stroke-width="2"/>`).join('')}</g>`;
const cube = (x, y) => `<rect x="${x}" y="${y}" width="${CUBE}" height="${CUBE}" rx="3" fill="#ffc93c" stroke="#d99a00" stroke-width="2"/>`;

// d barres de dix + u cubes (rangés par colonnes de 5)
export function blocks(d, u, cls = '') {
  const gap = 8;
  const barsW = d * (CUBE + gap);
  const cols = Math.ceil(u / 5);
  const w = Math.max(barsW + cols * (CUBE + 4) + (d && u ? 10 : 0), CUBE);
  const units = Array.from({ length: u }, (_, i) => cube(barsW + (d ? 10 : 0) + Math.floor(i / 5) * (CUBE + 4), 10 * CUBE - (i % 5 + 1) * (CUBE + 4) + 4)).join('');
  return `<svg class="blocks ${cls}" viewBox="-2 -2 ${w + 4} ${10 * CUBE + 4}" aria-hidden="true">${Array.from({ length: d }, (_, i) => bar(i * (CUBE + gap))).join('')}${units}</svg>`;
}

// Une collection d'objets rangés par lignes de 5 (plus facile à compter)
export const collection = (n, emoji) =>
  `<div class="cp-count">${Array.from({ length: Math.ceil(n / 5) }, (_, r) =>
    `<span>${emoji.repeat(Math.min(5, n - r * 5))}</span>`).join('')}</div>`;

// Points d'un dé / d'une boîte de 10, pour les doubles
export const dots = (n, color = '#ff8fab') =>
  `<span class="cp-dots" style="--c:${color}">${'<i></i>'.repeat(n)}</span>`;
