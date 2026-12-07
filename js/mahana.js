// Mahana, le petit panda mascotte — dessiné en SVG.
// mood : 'happy' | 'cheer' | 'think' | 'cheerup' (encourage après une erreur) | 'sleep'

// Catalogue de la garde-robe : kind 'acc' = accessoire, kind 'fur' = couleur du pelage
export const ACCESSORIES = [
  { id: 'feuille', name: 'Feuille de bambou', price: 0, emoji: '🍃' },
  { id: 'noeud', name: 'Joli nœud', price: 20, emoji: '🎀' },
  { id: 'fleurs', name: 'Couronne de fleurs', price: 40, emoji: '🌸' },
  { id: 'lunettes', name: 'Lunettes rondes', price: 60, emoji: '👓' },
  { id: 'chapeau', name: 'Chapeau de paille', price: 80, emoji: '👒' },
  { id: 'couronne', name: 'Couronne dorée', price: 150, emoji: '👑' },
  { id: 'casquette', name: 'Casquette', price: 30, emoji: '🧢' },
  { id: 'soleil', name: 'Lunettes de soleil', price: 50, emoji: '🕶️' },
  { id: 'bonnet', name: 'Bonnet à pompon', price: 70, emoji: '🧶' },
  { id: 'casque', name: 'Casque de musique', price: 100, emoji: '🎧' },
  { id: 'licorne', name: 'Corne de licorne', price: 200, emoji: '🦄' },
].map((a) => ({ kind: 'acc', ...a }));

// Couleurs du pelage : dark = taches/oreilles, inner = intérieur des oreilles, face = visage
export const FURS = [
  { id: 'noir', name: 'Panda noir et blanc', price: 0, dark: '#2f2a2a', inner: '#6d5f5f', face: '#fff', line: '#e8e2dc' },
  { id: 'brun', name: 'Panda brun', price: 50, dark: '#6b4a3a', inner: '#a07f6b', face: '#fbf3ea', line: '#eadcc9' },
  { id: 'roux', name: 'Panda roux', price: 80, dark: '#b5532a', inner: '#e3925f', face: '#fff4e6', line: '#f0d9bf' },
  { id: 'rose', name: 'Panda rose', price: 120, dark: '#d1608f', inner: '#f3a6c4', face: '#fff', line: '#f6dbe6' },
  { id: 'nuit', name: 'Panda bleu nuit', price: 160, dark: '#3b4b8c', inner: '#7f8fd0', face: '#f3f5ff', line: '#dde2f5' },
  { id: 'or', name: 'Panda doré', price: 250, dark: '#b8860b', inner: '#e8c25a', face: '#fffbea', line: '#f2e3b0' },
].map((f) => ({ kind: 'fur', ...f }));

export const furOf = (id) => FURS.find((f) => f.id === id) || FURS[0];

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
    default:
      return '';
  }
}

export function mahanaSVG({ mood = 'happy', accessory: acc = 'feuille', fur = 'noir', size = 120, cls = '' } = {}) {
  const F = furOf(fur);
  return `<svg class="mahana ${cls}" width="${size}" height="${size}" viewBox="0 0 200 200" aria-label="Mahana le panda" role="img">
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
    ${accessory(acc)}
    ${mood === 'sleep' ? '<text x="150" y="40" font-size="26" font-weight="800" fill="#7986cb">z</text><text x="168" y="20" font-size="18" font-weight="800" fill="#9fa8da">z</text>' : ''}
  </svg>`;
}
