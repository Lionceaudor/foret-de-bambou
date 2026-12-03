// Mahana, le petit panda mascotte — dessiné en SVG.
// mood : 'happy' | 'cheer' | 'think' | 'cheerup' (encourage après une erreur) | 'sleep'

export const ACCESSORIES = [
  { id: 'feuille', name: 'Feuille de bambou', price: 0, emoji: '🍃' },
  { id: 'noeud', name: 'Joli nœud', price: 20, emoji: '🎀' },
  { id: 'fleurs', name: 'Couronne de fleurs', price: 40, emoji: '🌸' },
  { id: 'lunettes', name: 'Lunettes rondes', price: 60, emoji: '👓' },
  { id: 'chapeau', name: 'Chapeau de paille', price: 80, emoji: '👒' },
  { id: 'couronne', name: 'Couronne dorée', price: 150, emoji: '👑' },
];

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
    default:
      return '';
  }
}

export function mahanaSVG({ mood = 'happy', accessory: acc = 'feuille', size = 120, cls = '' } = {}) {
  return `<svg class="mahana ${cls}" width="${size}" height="${size}" viewBox="0 0 200 200" aria-label="Mahana le panda" role="img">
    <circle cx="48" cy="46" r="24" fill="${INK}"/><circle cx="152" cy="46" r="24" fill="${INK}"/>
    <circle cx="50" cy="48" r="11" fill="#6d5f5f"/><circle cx="150" cy="48" r="11" fill="#6d5f5f"/>
    <ellipse cx="100" cy="102" rx="76" ry="68" fill="#fff" stroke="#e8e2dc" stroke-width="3"/>
    <ellipse cx="72" cy="94" rx="19" ry="24" transform="rotate(-28 72 94)" fill="${INK}"/>
    <ellipse cx="128" cy="94" rx="19" ry="24" transform="rotate(28 128 94)" fill="${INK}"/>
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
