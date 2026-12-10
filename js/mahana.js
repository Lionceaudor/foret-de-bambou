// Mahana, le petit panda mascotte — dessiné en SVG.
// mood : 'happy' | 'cheer' | 'think' | 'cheerup' (encourage après une erreur) | 'sleep'

// Catalogue de la garde-robe, rangé par onglet. Mahana porte un objet de chaque onglet en même temps.
// Prix pensés pour durer : une partie rapporte environ 30 pièces.
export const TABS = [
  { id: 'hat', emoji: '🎩', name: 'Chapeaux', removable: true },
  { id: 'eyes', emoji: '👓', name: 'Lunettes', removable: true },
  { id: 'neck', emoji: '🧣', name: 'Cou', removable: true },
  { id: 'fur', emoji: '🎨', name: 'Pelage' },
  { id: 'decor', emoji: '🏞️', name: 'Décors' },
];

const item = (kind) => (a) => ({ kind, ...a });

export const HATS = [
  { id: 'feuille', name: 'Feuille de bambou', price: 0, emoji: '🍃' },
  { id: 'noeud', name: 'Joli nœud', price: 60, emoji: '🎀' },
  { id: 'casquette', name: 'Casquette', price: 100, emoji: '🧢' },
  { id: 'fleurs', name: 'Couronne de fleurs', price: 150, emoji: '🌸' },
  { id: 'bonnet', name: 'Bonnet à pompon', price: 200, emoji: '🧶' },
  { id: 'chapeau', name: 'Chapeau de paille', price: 250, emoji: '👒' },
  { id: 'toque', name: 'Toque de chef', price: 300, emoji: '👨‍🍳' },
  { id: 'pirate', name: 'Chapeau de pirate', price: 400, emoji: '🏴‍☠️' },
  { id: 'cowboy', name: 'Chapeau de cow-boy', price: 500, emoji: '🤠' },
  { id: 'casque', name: 'Casque de musique', price: 600, emoji: '🎧' },
  { id: 'magicien', name: 'Chapeau de magicien', price: 750, emoji: '🧙' },
  { id: 'couronne', name: 'Couronne dorée', price: 900, emoji: '👑' },
  { id: 'licorne', name: 'Corne de licorne', price: 1000, emoji: '🦄' },
].map(item('hat'));

export const GLASSES = [
  { id: 'lunettes', name: 'Lunettes rondes', price: 120, emoji: '👓' },
  { id: 'soleil', name: 'Lunettes de soleil', price: 180, emoji: '🕶️' },
  { id: 'coeur', name: 'Lunettes cœur', price: 250, emoji: '💖' },
  { id: 'etoiles', name: 'Lunettes étoiles', price: 350, emoji: '⭐' },
  { id: 'masque', name: 'Masque de super-héros', price: 450, emoji: '🦸' },
  { id: 'monocle', name: 'Monocle', price: 550, emoji: '🧐' },
].map(item('eyes'));

export const NECK = [
  { id: 'papillon', name: 'Nœud papillon', price: 100, emoji: '🎀' },
  { id: 'echarpe', name: 'Écharpe', price: 180, emoji: '🧣' },
  { id: 'lei', name: 'Collier de fleurs', price: 250, emoji: '🌺' },
  { id: 'perles', name: 'Collier de perles', price: 350, emoji: '📿' },
  { id: 'medaille', name: "Médaille d'or", price: 600, emoji: '🥇' },
].map(item('neck'));

// Couleurs du pelage : dark = taches/oreilles, inner = intérieur des oreilles, face = visage
export const FURS = [
  { id: 'noir', name: 'Panda noir et blanc', price: 0, dark: '#2f2a2a', inner: '#6d5f5f', face: '#fff', line: '#e8e2dc' },
  { id: 'brun', name: 'Panda brun', price: 150, dark: '#6b4a3a', inner: '#a07f6b', face: '#fbf3ea', line: '#eadcc9' },
  { id: 'roux', name: 'Panda roux', price: 250, dark: '#b5532a', inner: '#e3925f', face: '#fff4e6', line: '#f0d9bf' },
  { id: 'gris', name: 'Panda gris nuage', price: 300, dark: '#6b7280', inner: '#9ca3af', face: '#fff', line: '#e5e7eb' },
  { id: 'rose', name: 'Panda rose', price: 400, dark: '#d1608f', inner: '#f3a6c4', face: '#fff', line: '#f6dbe6' },
  { id: 'menthe', name: 'Panda menthe', price: 450, dark: '#2e9e8a', inner: '#7fd3c4', face: '#f2fffc', line: '#d3efe9' },
  { id: 'nuit', name: 'Panda bleu nuit', price: 550, dark: '#3b4b8c', inner: '#7f8fd0', face: '#f3f5ff', line: '#dde2f5' },
  { id: 'violet', name: 'Panda violet', price: 650, dark: '#7b4bb5', inner: '#b394e0', face: '#fbf7ff', line: '#e6dcf5' },
  { id: 'or', name: 'Panda doré', price: 1000, dark: '#b8860b', inner: '#e8c25a', face: '#fffbea', line: '#f2e3b0' },
].map(item('fur'));

// Décors : le fond derrière Mahana (dessiné en CSS, classe decor--id)
export const DECORS = [
  { id: 'foret', name: 'Forêt de bambous', price: 0, emoji: '🎋' },
  { id: 'plage', name: 'La plage', price: 300, emoji: '🏖️' },
  { id: 'neige', name: 'La montagne enneigée', price: 400, emoji: '❄️' },
  { id: 'mer', name: 'Le fond de la mer', price: 500, emoji: '🐠' },
  { id: 'ciel-nuit', name: 'La nuit étoilée', price: 650, emoji: '🌙' },
  { id: 'arc', name: "L'arc-en-ciel", price: 800, emoji: '🌈' },
].map(item('decor'));

export const CATALOG = [...HATS, ...GLASSES, ...NECK, ...FURS, ...DECORS];
// Chaque objet doit avoir un identifiant unique (sinon on achète le mauvais : bug de « nuit » en déc. 2026)
if (new Set(CATALOG.map((a) => a.id)).size !== CATALOG.length) console.error('Garde-robe : identifiants en double');
export const findItem = (id) => CATALOG.find((a) => a.id === id);
export const furOf = (id) => FURS.find((f) => f.id === id) || FURS[0];

// Tenue complète d'un joueur, à passer à mahanaSVG : mahanaSVG({ ...look(p), size })
export const look = (p) => ({ hat: p.wear?.hat, eyes: p.wear?.eyes, neck: p.wear?.neck, fur: p.fur });

const INK = '#2f2a2a';

function eyes(mood) {
  if (mood === 'cheer' || mood === 'sleep') {
    // yeux fermés, en arc
    const d = mood === 'cheer' ? 'M64 94 Q73 84 82 94 M118 94 Q127 84 136 94' : 'M64 90 Q73 98 82 90 M118 90 Q127 98 136 90';
    return `<path d="${d}" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
  }
  const dx = mood === 'think' ? 3 : 0;
  const dy = mood === 'think' ? -4 : 0;
  const eye = (cx) => `
    <circle cx="${cx}" cy="91" r="9.5" fill="#fff"/>
    <circle cx="${cx + dx}" cy="${92 + dy}" r="6.2" fill="${INK}"/>
    <circle cx="${cx + dx + 2.2}" cy="${89.5 + dy}" r="2.3" fill="#fff"/>`;
  let brows = '';
  if (mood === 'cheerup') brows = `<path d="M62 70 Q72 64 82 70 M118 70 Q128 64 138 70" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  return eye(73) + eye(127) + brows;
}

function mouth(mood) {
  switch (mood) {
    case 'cheer':
      return `<path d="M88 119 Q100 140 112 119 Z" fill="#c2185b" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
              <path d="M93 128 Q100 134 107 128" fill="#ff8a80"/>`;
    case 'think':
      return `<ellipse cx="106" cy="124" rx="4" ry="3.5" fill="${INK}"/>`;
    case 'cheerup':
      return `<path d="M90 121 Q100 129 110 121" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
    case 'sleep':
      return `<ellipse cx="100" cy="123" rx="3" ry="2.5" fill="${INK}"/>`;
    default:
      return `<path d="M100 115 L100 119 M88 119 Q94 127 100 119 Q106 127 112 119" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  }
}

function accessory(id) {
  switch (id) {
    case 'feuille':
      return `<g transform="rotate(-20 118 34)">
        <path d="M100 40 Q118 10 146 22 Q126 44 100 40 Z" fill="#7cc576" stroke="#3f8f3a" stroke-width="2.5"/>
        <path d="M102 39 Q122 26 142 23" stroke="#3f8f3a" stroke-width="2" fill="none"/></g>`;
    case 'noeud':
      return `<g transform="translate(150 40) rotate(20)">
        <path d="M0 0 L-22 -14 L-22 14 Z M0 0 L22 -14 L22 14 Z" fill="#ff80ab" stroke="#c2185b" stroke-width="2.5" stroke-linejoin="round"/>
        <circle r="6" fill="#ff4081" stroke="#c2185b" stroke-width="2.5"/></g>`;
    case 'fleurs': {
      const cols = ['#ff8a80', '#ffd54f', '#f8bbd0', '#ba68c8', '#81d4fa', '#ff8a80', '#ffd54f'];
      return cols.map((c, i) => {
        const a = Math.PI + (i / (cols.length - 1)) * Math.PI;
        const x = 100 + Math.cos(a) * 66, y = 88 + Math.sin(a) * 58;
        return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">
          ${[0, 1, 2, 3, 4].map((k) => `<circle cx="${(Math.cos(k * 1.2566) * 6).toFixed(1)}" cy="${(Math.sin(k * 1.2566) * 6).toFixed(1)}" r="5.5" fill="${c}"/>`).join('')}
          <circle r="4" fill="#fff59d"/></g>`;
      }).join('');
    }
    case 'lunettes':
      return `<g fill="rgba(200,230,255,.35)" stroke="#8d6e63" stroke-width="4">
        <circle cx="73" cy="92" r="17"/><circle cx="127" cy="92" r="17"/>
        <path d="M90 90 Q100 84 110 90" fill="none"/></g>`;
    case 'chapeau':
      return `<g>
        <ellipse cx="100" cy="44" rx="78" ry="16" fill="#f4d58d" stroke="#b8893b" stroke-width="3"/>
        <path d="M60 44 Q62 6 100 6 Q138 6 140 44 Z" fill="#f4d58d" stroke="#b8893b" stroke-width="3"/>
        <path d="M61 36 Q100 46 139 36 L140 44 Q100 54 60 44 Z" fill="#e57373"/>
        <circle cx="128" cy="34" r="6" fill="#fff59d" stroke="#f9a825" stroke-width="2"/></g>`;
    case 'couronne':
      return `<g transform="translate(0 -4)">
        <path d="M66 46 L62 12 L82 30 L100 6 L118 30 L138 12 L134 46 Z" fill="#ffd54f" stroke="#f9a825" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="100" cy="32" r="5" fill="#e91e63"/><circle cx="80" cy="38" r="4" fill="#42a5f5"/><circle cx="120" cy="38" r="4" fill="#66bb6a"/></g>`;
    case 'casquette':
      return `<g>
        <path d="M58 52 Q60 12 100 12 Q140 12 142 52 Z" fill="#42a5f5" stroke="#1565c0" stroke-width="3" stroke-linejoin="round"/>
        <path d="M100 12 L100 52" stroke="#1565c0" stroke-width="2"/>
        <circle cx="100" cy="12" r="5" fill="#1565c0"/>
        <path d="M56 50 Q30 50 22 62 Q50 64 80 54 Z" fill="#1e88e5" stroke="#1565c0" stroke-width="3" stroke-linejoin="round"/></g>`;
    case 'soleil':
      return `<g stroke="#212121" stroke-width="4">
        <path d="M54 82 H92 Q92 108 73 108 Q54 108 54 82 Z" fill="#37474f"/>
        <path d="M108 82 H146 Q146 108 127 108 Q108 108 108 82 Z" fill="#37474f"/>
        <path d="M92 86 Q100 80 108 86 M54 84 L36 78 M146 84 L164 78" fill="none"/>
        <path d="M62 88 L70 88" stroke="#90a4ae" stroke-width="3" stroke-linecap="round"/>
        <path d="M116 88 L124 88" stroke="#90a4ae" stroke-width="3" stroke-linecap="round"/></g>`;
    case 'bonnet':
      return `<g>
        <path d="M54 54 Q54 6 100 6 Q146 6 146 54 Z" fill="#ef5350" stroke="#c62828" stroke-width="3" stroke-linejoin="round"/>
        <path d="M76 12 L76 50 M100 6 L100 50 M124 12 L124 50" stroke="#e53935" stroke-width="4"/>
        <rect x="50" y="44" width="100" height="16" rx="8" fill="#fff" stroke="#e0e0e0" stroke-width="3"/>
        <circle cx="100" cy="6" r="11" fill="#fff" stroke="#e0e0e0" stroke-width="3"/></g>`;
    case 'casque':
      return `<g>
        <path d="M34 92 Q30 22 100 20 Q170 22 166 92" fill="none" stroke="#7e57c2" stroke-width="9" stroke-linecap="round"/>
        <rect x="20" y="78" width="24" height="40" rx="11" fill="#9575cd" stroke="#5e35b1" stroke-width="3"/>
        <rect x="156" y="78" width="24" height="40" rx="11" fill="#9575cd" stroke="#5e35b1" stroke-width="3"/>
        <text x="168" y="70" font-size="20" fill="#7e57c2">♪</text></g>`;
    case 'licorne':
      return `<g>
        <path d="M88 44 L100 -2 L112 44 Z" fill="#fff59d" stroke="#f9a825" stroke-width="3" stroke-linejoin="round"/>
        <path d="M92 32 L108 26 M95 20 L106 15" stroke="#f9a825" stroke-width="2.5"/>
        <circle cx="76" cy="42" r="7" fill="#f8bbd0"/><circle cx="124" cy="42" r="7" fill="#b3e5fc"/>
        <circle cx="66" cy="48" r="5" fill="#e1bee7"/><circle cx="134" cy="48" r="5" fill="#c8e6c9"/></g>`;
    case 'noel':
      return `<g>
        <path d="M54 50 Q64 8 112 8 Q150 10 164 44 Q170 60 178 70 L166 76 Q156 56 140 46 Z" fill="#e53935" stroke="#b71c1c" stroke-width="3" stroke-linejoin="round"/>
        <rect x="46" y="40" width="108" height="20" rx="10" fill="#fff" stroke="#e0e0e0" stroke-width="3"/>
        <circle cx="174" cy="76" r="12" fill="#fff" stroke="#e0e0e0" stroke-width="3"/></g>`;
    case 'toque':
      return `<g stroke="#d7d2cc" stroke-width="3">
        <circle cx="72" cy="24" r="17" fill="#fff"/><circle cx="128" cy="24" r="17" fill="#fff"/><circle cx="100" cy="14" r="21" fill="#fff"/>
        <rect x="64" y="28" width="72" height="24" rx="5" fill="#fff"/>
        <path d="M80 34 V48 M100 34 V48 M120 34 V48" stroke="#e8e3dd"/></g>`;
    case 'pirate':
      return `<g>
        <path d="M36 50 Q60 0 100 8 Q140 0 164 50 Q100 30 36 50 Z" fill="#263238" stroke="#11181c" stroke-width="3" stroke-linejoin="round"/>
        <path d="M44 46 Q100 28 156 46" stroke="#ffca28" stroke-width="3.5" fill="none"/>
        <circle cx="100" cy="22" r="8" fill="#fff"/><rect x="96" y="27" width="8" height="5" rx="1.5" fill="#fff"/>
        <circle cx="97" cy="21" r="2" fill="#263238"/><circle cx="103" cy="21" r="2" fill="#263238"/>
        <path d="M86 34 L114 42 M114 34 L86 42" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>`;
    case 'cowboy':
      return `<g>
        <path d="M66 46 Q60 4 86 10 Q100 20 114 10 Q140 4 134 46 Z" fill="#a0612d" stroke="#6d3f17" stroke-width="3" stroke-linejoin="round"/>
        <path d="M66 38 Q100 46 134 38 L135 46 Q100 54 65 46 Z" fill="#5d3a1a"/>
        <path d="M14 40 Q30 58 100 54 Q170 58 186 40 Q176 62 100 64 Q24 62 14 40 Z" fill="#b5713a" stroke="#6d3f17" stroke-width="3" stroke-linejoin="round"/>
        <path d="M100 33 l3 6 6 1 -4.5 4 1 6 -5.5 -3 -5.5 3 1 -6 -4.5 -4 6 -1 Z" fill="#ffd54f"/></g>`;
    case 'magicien':
      return `<g>
        <path d="M58 50 L112 -16 L142 50 Z" fill="#5e35b1" stroke="#3b1f86" stroke-width="3" stroke-linejoin="round"/>
        <ellipse cx="100" cy="50" rx="58" ry="11" fill="#4527a0" stroke="#3b1f86" stroke-width="3"/>
        <text x="84" y="40" font-size="16" fill="#ffd54f">★</text><text x="108" y="22" font-size="12" fill="#ffd54f">★</text><text x="116" y="44" font-size="10" fill="#fff59d">✦</text></g>`;
    case 'coeur': {
      const h = (cx) => `<path d="M${cx} 108 C${cx - 26} 92 ${cx - 20} 66 ${cx} 80 C${cx + 20} 66 ${cx + 26} 92 ${cx} 108 Z"/>`;
      return `<g fill="rgba(255,82,120,.45)" stroke="#e91e63" stroke-width="4" stroke-linejoin="round">${h(73)}${h(127)}
        <path d="M92 86 Q100 80 108 86" fill="none"/></g>`;
    }
    case 'etoiles': {
      const st = (cx, cy) => Array.from({ length: 10 }, (_, k) => {
        const r = k % 2 ? 10 : 22, a = -Math.PI / 2 + (k * Math.PI) / 5;
        return `${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`;
      }).join(' ');
      return `<g fill="rgba(255,213,79,.55)" stroke="#f9a825" stroke-width="3.5" stroke-linejoin="round">
        <polygon points="${st(73, 93)}"/><polygon points="${st(127, 93)}"/><path d="M93 88 Q100 82 107 88" fill="none"/></g>`;
    }
    case 'masque':
      return `<path fill-rule="evenodd" d="M40 80 Q70 66 100 82 Q130 66 160 80 Q164 100 146 108 Q128 114 100 100 Q72 114 54 108 Q36 100 40 80 Z
        M73 80 a12 11 0 1 0 0.1 0 Z M127 80 a12 11 0 1 0 0.1 0 Z" fill="#e53935" stroke="#b71c1c" stroke-width="3"/>
        <path d="M40 82 L22 74 M40 86 L20 90" stroke="#e53935" stroke-width="5" stroke-linecap="round"/>`;
    case 'monocle':
      return `<g fill="none" stroke="#c99a2e" stroke-width="4">
        <circle cx="127" cy="91" r="17" fill="rgba(200,230,255,.3)"/>
        <path d="M140 103 Q150 130 142 158" stroke-width="2" stroke-dasharray="3 3"/></g>`;
    case 'papillon':
      return `<g transform="translate(100 176)">
        <path d="M0 0 L-26 -14 L-26 14 Z M0 0 L26 -14 L26 14 Z" fill="#e53935" stroke="#b71c1c" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="-16" cy="-3" r="2.5" fill="#fff"/><circle cx="-18" cy="6" r="2.5" fill="#fff"/><circle cx="16" cy="-3" r="2.5" fill="#fff"/><circle cx="18" cy="6" r="2.5" fill="#fff"/>
        <rect x="-6" y="-7" width="12" height="14" rx="4" fill="#c62828"/></g>`;
    case 'echarpe':
      return `<g stroke="#00796b" stroke-width="3" stroke-linejoin="round">
        <path d="M34 152 Q100 186 166 152 L170 170 Q100 204 30 170 Z" fill="#26a69a"/>
        <path d="M124 176 L120 200 L144 200 L146 172 Z" fill="#26a69a"/>
        <path d="M60 164 L56 182 M100 174 L100 192 M140 164 L144 182" stroke="#ffeb3b" stroke-width="5"/></g>`;
    case 'lei': {
      const cols = ['#ff8a80', '#ffd54f', '#f48fb1', '#ff7043', '#ffffff', '#f48fb1', '#ffd54f', '#ff8a80'];
      return cols.map((c, i) => {
        const t = i / (cols.length - 1), a = Math.PI * (0.92 - 0.84 * t);
        const x = 100 + Math.cos(a) * 66, y = 150 + Math.sin(a) * 36;
        return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">
          ${[0, 1, 2, 3, 4].map((k) => `<ellipse cx="${(Math.cos(k * 1.2566) * 6).toFixed(1)}" cy="${(Math.sin(k * 1.2566) * 6).toFixed(1)}" rx="6" ry="5" fill="${c}" stroke="#e57373" stroke-width=".8"/>`).join('')}
          <circle r="3.5" fill="#ffeb3b"/></g>`;
      }).join('');
    }
    case 'perles':
      return Array.from({ length: 13 }, (_, i) => {
        const a = Math.PI * (0.9 - 0.8 * (i / 12));
        return `<circle cx="${(100 + Math.cos(a) * 62).toFixed(1)}" cy="${(156 + Math.sin(a) * 30).toFixed(1)}" r="6" fill="#fffdf7" stroke="#d8cfc4" stroke-width="2"/>`;
      }).join('');
    case 'medaille':
      return `<g>
        <path d="M70 150 L96 184 L104 184 L130 150 L118 150 L100 176 L82 150 Z" fill="#1e88e5" stroke="#1565c0" stroke-width="2.5" stroke-linejoin="round"/>
        <circle cx="100" cy="186" r="13" fill="#ffd54f" stroke="#f9a825" stroke-width="3"/>
        <path d="M100 179 l2.2 4.6 5 .7 -3.6 3.4 .9 5 -4.5 -2.4 -4.5 2.4 .9 -5 -3.6 -3.4 5 -.7 Z" fill="#f9a825"/></g>`;
    default:
      return '';
  }
}

// hat / eyes / neck : un objet par onglet (look(p) les donne pour un joueur). Sans rien : la feuille de bambou.
export function mahanaSVG({ mood = 'happy', hat, eyes: glasses, neck, fur = 'noir', size = 120, cls = '' } = {}) {
  if (hat === undefined && glasses === undefined && neck === undefined) hat = 'feuille';
  const F = furOf(fur);
  return `<svg class="mahana ${cls}" width="${size}" height="${size}" viewBox="0 0 200 200" overflow="visible" aria-label="Mahana le panda" role="img">
    <circle cx="48" cy="46" r="24" fill="${F.dark}"/><circle cx="152" cy="46" r="24" fill="${F.dark}"/>
    <circle cx="50" cy="48" r="11" fill="${F.inner}"/><circle cx="150" cy="48" r="11" fill="${F.inner}"/>
    <ellipse cx="100" cy="102" rx="76" ry="68" fill="${F.face}" stroke="${F.line}" stroke-width="3"/>
    <ellipse cx="72" cy="94" rx="19" ry="24" transform="rotate(-28 72 94)" fill="${F.dark}"/>
    <ellipse cx="128" cy="94" rx="19" ry="24" transform="rotate(28 128 94)" fill="${F.dark}"/>
    ${eyes(mood)}
    <ellipse cx="100" cy="111" rx="10" ry="7" fill="${INK}"/>
    <ellipse cx="97" cy="109" rx="3" ry="1.8" fill="#6d5f5f"/>
    ${mouth(mood)}
    <ellipse cx="50" cy="120" rx="12" ry="7" fill="#ffab91" opacity=".6"/>
    <ellipse cx="150" cy="120" rx="12" ry="7" fill="#ffab91" opacity=".6"/>
    ${accessory(neck)}${accessory(glasses)}${accessory(hat)}
    ${mood === 'sleep' ? '<text x="150" y="40" font-size="26" font-weight="800" fill="#7986cb">z</text><text x="168" y="20" font-size="18" font-weight="800" fill="#9fa8da">z</text>' : ''}
  </svg>`;
}
