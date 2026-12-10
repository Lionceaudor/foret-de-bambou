// Des enfants dessinés en SVG, style « flat design » (de face et de dos) :
// chaque partie du corps peut être surlignée ou touchée. L'enfant change d'une question à l'autre.

// Filles et garçons, couleurs de peau et coiffures variées
export const CHARACTERS = [
  { id: 'a', skin: '#f7cba9', skinD: '#e9ad87', hair: '#4a3226', hairL: '#6b4a37', style: 'short', shirt: '#2bb3a3', bottom: 'shorts', bottomC: '#3f5bb5', bottomD: '#334a96' },
  { id: 'b', skin: '#d9a27a', skinD: '#c4875d', hair: '#2b1d17', hairL: '#47322a', style: 'puffs', shirt: '#ef7a85', bottom: 'skirt', bottomC: '#7e57c2' },
  { id: 'c', skin: '#8d5a3b', skinD: '#764a2f', hair: '#1e1512', hairL: '#3a2a22', style: 'crop', shirt: '#e85d5d', bottom: 'shorts', bottomC: '#4a6fa5', bottomD: '#3d5c8a' },
  { id: 'd', skin: '#fbd8bf', skinD: '#efb995', hair: '#d9a441', hairL: '#f0c867', style: 'long', shirt: '#9c6ade', bottom: 'shorts', bottomC: '#2bb3a3', bottomD: '#1f968a' },
  { id: 'e', skin: '#eec39a', skinD: '#dba77b', hair: '#1e1a1a', hairL: '#3b3434', style: 'straight', shirt: '#3f8fe0', bottom: 'shorts', bottomC: '#6d6d6d', bottomD: '#585858' },
  { id: 'f', skin: '#6e4128', skinD: '#5a3420', hair: '#1a1210', hairL: '#3a2a22', style: 'pigtails', shirt: '#4caf50', bottom: 'skirt', bottomC: '#3f5bb5' },
  { id: 'g', skin: '#f2c4a0', skinD: '#e2a57c', hair: '#8a4b2a', hairL: '#a8643c', style: 'long', shirt: '#5c6bc0', bottom: 'shorts', bottomC: '#8d6e63', bottomD: '#76594f' },
  { id: 'h', skin: '#c68863', skinD: '#ad714e', hair: '#2b1d17', hairL: '#47322a', style: 'crop', clip: true, shirt: '#f06292', bottom: 'jeans', bottomC: '#4a6fa5', bottomD: '#3d5c8a' },
];
const EYE = '#2a1d17', MOUTH = '#8e3a31', CHEEK = '#f59a8b', LEAF = '#c8f07a';

let current = CHARACTERS[0], last = 0;
// Choisit un autre enfant (jamais deux fois le même de suite)
export function nextCharacter() {
  let i;
  do { i = Math.floor(Math.random() * CHARACTERS.length); } while (i === last);
  last = i; current = CHARACTERS[i];
  return current;
}

// Bas : short ou jupe
const legFill = (C) => (C.bottom === 'jeans' ? C.bottomC : C.skin);

function bottom(C, back = false) {
  if (C.bottom === 'jeans') {
    return `<path d="M80 220 H160 V252 H80 Z" fill="${C.bottomC}"/>`
      + (back ? '' : `<path d="M120 226 V250" stroke="${C.bottomD}" stroke-width="3" stroke-linecap="round"/>`);
  }
  if (C.bottom === 'skirt') return `<path d="M84 216 H156 L168 262 Q120 272 72 262 Z" fill="${C.bottomC}"/>`;
  return `<path d="M80 220 H160 V258 Q160 263 155 263 H127 L120 ${back ? 246 : 242} L113 263 H85 Q80 263 80 258 Z" fill="${C.bottomC}"/>`
    + (back ? '' : `<path d="M120 226 V242" stroke="${C.bottomD}" stroke-width="3" stroke-linecap="round"/>`);
}

// Cheveux derrière la tête et les épaules (dessinés avant le corps) — coordonnées de la tête
function hairBehind(C) {
  if (C.style === 'long') return `<path d="M70 74 C66 30 100 18 120 18 C140 18 174 30 170 74 L174 150 Q120 162 66 150 Z" fill="${C.hair}"/>`;
  if (C.style === 'puffs') return `<circle cx="76" cy="36" r="21" fill="${C.hair}"/><circle cx="164" cy="36" r="21" fill="${C.hair}"/>`;
  return '';
}

const CAP = 'M74 72 C70 34 100 24 120 24 C140 24 170 34 166 72 C158 54 140 46 120 46 C100 46 82 54 74 72 Z';

// Cheveux devant (sur la tête)
function hairFront(C, a) {
  const P = (d, f = C.hair) => `<path d="${d}" fill="${f}" ${a}/>`;
  switch (C.style) {
    case 'long':
      return P('M73 78 C66 30 100 20 120 20 C144 20 174 30 167 78 C162 60 152 50 142 48 C130 58 108 60 92 54 C84 60 78 68 73 78 Z');
    case 'puffs':
      return P(CAP) + `<circle cx="90" cy="40" r="4" fill="#ffd166" ${a}/><circle cx="150" cy="40" r="4" fill="#ffd166" ${a}/>`;
    case 'crop':
      return P(CAP) + [[80, 60], [90, 50], [103, 44], [120, 42], [137, 44], [150, 50], [160, 60], [100, 32], [120, 28], [140, 32]]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="${C.hair}" ${a}/>`).join('')
        + (C.clip ? `<g ${a}>${[0, 72, 144, 216, 288].map((r) => `<circle cx="150" cy="40" r="4.5" transform="rotate(${r} 150 46)" fill="#ffd1dc"/>`).join('')}<circle cx="150" cy="46" r="3" fill="#ffc107"/></g>` : '');
    case 'straight':
      return P('M72 80 C66 30 100 18 120 18 C140 18 174 30 168 80 L161 80 C159 64 152 56 140 56 H100 C88 56 81 64 79 80 Z');
    case 'pigtails':
      return P(CAP) + [-1, 1].map((k) => {
        const X = (x) => 120 + k * x;
        return [[50, 84], [52, 100], [54, 116], [55, 132]].map(([x, y]) => `<circle cx="${X(x)}" cy="${y}" r="9" fill="${C.hair}" ${a}/>`).join('')
          + `<rect x="${X(55) - 7}" y="139" width="14" height="6" rx="3" fill="#ff8fab" ${a}/><path d="M${X(55) - 5} 145 L${X(55)} 158 L${X(55) + 5} 145 Z" fill="${C.hair}" ${a}/>`;
      }).join('');
    default: // short
      return P('M73 78 C66 34 98 20 122 22 C152 22 174 40 167 80 C162 62 150 50 134 48 C126 58 104 64 84 62 C79 66 76 72 73 78 Z')
        + P('M118 24 C122 12 136 10 140 16 C132 16 126 20 124 26 Z')
        + `<path d="M96 38 C108 30 126 30 136 38" fill="none" stroke="${C.hairL}" stroke-width="3" stroke-linecap="round" ${a}/>`;
  }
}

// m(part, side, idx, hiable) → attributs data-part / class="hi"
function frontSVG(m, C) {
  let s = '';
  // Ombre au sol, cheveux longs derrière
  s += '<ellipse cx="120" cy="356" rx="70" ry="8" fill="#000" opacity=".07"/>';
  s += `<g transform="translate(0 -5)">${hairBehind(C)}</g>`;
  // Jambes
  s += `<rect x="87" y="240" width="22" height="98" rx="11" fill="${legFill(C)}" ${m('leg', 'l')}/>`;
  s += `<rect x="131" y="240" width="22" height="98" rx="11" fill="${legFill(C)}" ${m('leg', 'r')}/>`;
  if (C.bottom === 'jeans') s += `<path d="M88 322 H108 M132 322 H152" stroke="${C.bottomD}" stroke-width="3" stroke-linecap="round"/>`;
  // Pieds et orteils (le gros orteil côté intérieur)
  const TOES = [[107, 5.4], [100, 4.6], [93.5, 4.2], [87.5, 3.8], [82, 3.4]];
  for (const side of ['l', 'r']) {
    const X = (x) => (side === 'l' ? x : 240 - x);
    s += `<ellipse cx="${X(96)}" cy="341" rx="20" ry="10" fill="${C.skin}" ${m('foot', side)}/>`;
    TOES.forEach(([x, r], i) => {
      s += `<circle cx="${X(x)}" cy="${348 - r / 3}" r="${r}" fill="${C.skin}" stroke="${C.skinD}" stroke-width="1.2" ${m('toe', side, i)}/>`;
      if (m.touch) s += `<circle cx="${X(x)}" cy="349" r="${r + 1.5}" fill="transparent" ${m('toe', side, i, false)}/>`;
    });
  }
  s += bottom(C);
  // Bras, mains et doigts
  for (const side of ['l', 'r']) {
    const sx = side === 'l' ? 90 : 150, ang = side === 'l' ? 25 : -25, k = side === 'l' ? 1 : -1;
    const FINGERS = [[68 * k, 8, 15, 9], [30 * k, 9, 20, 8.5], [9 * k, 9, 22, 8.5], [-12 * k, 9, 20, 8.5], [-33 * k, 8, 16, 7.5]];
    s += `<g transform="translate(${sx} 134) rotate(${ang})">`;
    s += `<rect x="-10" y="0" width="20" height="84" rx="10" fill="${C.skin}" ${m('arm', side)}/>`;
    s += '<g transform="translate(0 94)">';
    FINGERS.forEach(([a, y, h, w], i) => {
      s += `<rect x="${-w / 2}" y="${y}" width="${w}" height="${h}" rx="${w / 2}" transform="rotate(${a})" fill="${C.skin}" stroke="${C.skinD}" stroke-width="1.2" ${m('finger', side, i)}/>`;
      if (m.touch) s += `<circle cy="${y + h - 2}" r="8" transform="rotate(${a})" fill="transparent" ${m('finger', side, i, false)}/>`;
    });
    s += `<circle r="14" fill="${C.skin}" ${m('hand', side)}/>`;
    s += '</g>';
    s += `<rect x="-13" y="-6" width="26" height="30" rx="11" fill="${C.shirt}"/>`; // manche courte
    s += '</g>';
  }
  // Cou
  s += `<rect x="110" y="104" width="20" height="30" rx="8" fill="${C.skinD}" ${m('neck')}/>`;
  // Tee-shirt, petite feuille de bambou, et ventre
  s += `<path d="M82 136 Q82 124 96 124 H144 Q158 124 158 136 L160 220 Q160 228 152 228 H88 Q80 228 80 220 Z" fill="${C.shirt}"/>`;
  s += `<path d="M105 124 Q120 142 135 124 Z" fill="${C.skinD}" ${m('neck', null, null, false)}/>`;
  s += `<path d="M142 152 q10 -12 4 -20 q-10 6 -4 20 z" fill="${LEAF}"/>`;
  s += `<ellipse cx="120" cy="190" rx="27" ry="22" fill="${C.shirt}" ${m('stomach')}/>`;
  // Tête (surlignée par un cercle autour, pour ne pas peindre le visage en jaune)
  const hd = m('head', null, null, false);
  const headOn = m('head').includes('hi');
  s += '<g transform="translate(0 -5)">';
  s += `<circle cx="74" cy="80" r="10" fill="${C.skinD}" ${hd}/><circle cx="166" cy="80" r="10" fill="${C.skinD}" ${hd}/>`;
  s += `<circle cx="120" cy="74" r="46" fill="${C.skin}" ${hd}/>`;
  s += hairFront(C, hd);
  // Visage
  s += `<ellipse cx="104" cy="82" rx="6" ry="7.5" fill="#fff" ${hd}/><ellipse cx="136" cy="82" rx="6" ry="7.5" fill="#fff" ${hd}/>`;
  s += `<ellipse cx="104.5" cy="83" rx="4.3" ry="5.6" fill="${EYE}" ${hd}/><ellipse cx="135.5" cy="83" rx="4.3" ry="5.6" fill="${EYE}" ${hd}/>`;
  s += `<circle cx="106" cy="80.5" r="1.6" fill="#fff" ${hd}/><circle cx="137" cy="80.5" r="1.6" fill="#fff" ${hd}/>`;
  s += `<circle cx="93" cy="97" r="7" fill="${CHEEK}" opacity=".4" ${hd}/><circle cx="147" cy="97" r="7" fill="${CHEEK}" opacity=".4" ${hd}/>`;
  s += `<path d="M110 98 Q120 111 130 98 Z" fill="${MOUTH}" ${hd}/>`;
  if (headOn) s += '<circle cx="120" cy="70" r="57" fill="none" stroke="#ffc107" stroke-width="6" class="ring"/>';
  s += '</g>';
  return s;
}

function backSVG(m, C) {
  let s = '';
  s += '<ellipse cx="120" cy="356" rx="70" ry="8" fill="#000" opacity=".07"/>';
  s += `<rect x="87" y="240" width="22" height="98" rx="11" fill="${legFill(C)}"/><rect x="131" y="240" width="22" height="98" rx="11" fill="${legFill(C)}"/>`;
  s += `<ellipse cx="99" cy="340" rx="14" ry="9" fill="${C.skinD}"/><ellipse cx="141" cy="340" rx="14" ry="9" fill="${C.skinD}"/>`;
  s += bottom(C, true);
  for (const [sx, ang] of [[90, 25], [150, -25]]) {
    s += `<g transform="translate(${sx} 134) rotate(${ang})"><rect x="-10" y="0" width="20" height="84" rx="10" fill="${C.skin}"/><circle cy="96" r="15" fill="${C.skin}"/>`
      + `<rect x="-13" y="-6" width="26" height="30" rx="11" fill="${C.shirt}"/></g>`;
  }
  s += `<rect x="110" y="108" width="20" height="24" rx="8" fill="${C.skinD}"/>`;
  s += `<path d="M82 136 Q82 124 96 124 H144 Q158 124 158 136 L160 220 Q160 228 152 228 H88 Q80 228 80 220 Z" fill="${C.shirt}" ${m('back')}/>`;
  s += `<circle cx="74" cy="80" r="10" fill="${C.skinD}"/><circle cx="166" cy="80" r="10" fill="${C.skinD}"/>`;
  if (C.style === 'puffs') s += `<circle cx="76" cy="34" r="21" fill="${C.hair}"/><circle cx="164" cy="34" r="21" fill="${C.hair}"/>`;
  s += `<circle cx="120" cy="72" r="47" fill="${C.hair}"/><path d="M80 92 Q120 124 160 92 Q150 112 120 114 Q90 112 80 92 Z" fill="${C.hair}"/>`;
  if (C.style === 'long') s += `<path d="M74 72 L70 156 Q120 168 170 156 L166 72 Z" fill="${C.hair}"/>`;
  if (C.style === 'pigtails') {
    s += [70, 170].map((x) => [86, 102, 118, 134].map((y) => `<circle cx="${x}" cy="${y}" r="9" fill="${C.hair}"/>`).join('')
      + `<rect x="${x - 7}" y="139" width="14" height="6" rx="3" fill="#ff8fab"/>`).join('');
  }
  s += `<path d="M98 40 C110 32 130 32 142 42" fill="none" stroke="${C.hairL}" stroke-width="3" stroke-linecap="round"/>`;
  return s;
}

// hi : liste de { part, side?, idx? } à surligner
function marker(hi, interactive) {
  const fn = (part, side = null, idx = null, hiable = true) => {
    const on = hiable && hi.some((h) => h.part === part && (h.side == null || h.side === side) && (h.idx == null || h.idx === idx));
    const data = interactive ? `data-part="${part}"${side ? ` data-side="${side}"` : ''}` : '';
    return `${data} ${on ? 'class="hi"' : ''}`;
  };
  fn.touch = interactive;
  return fn;
}

// Cadrages des images de chaque mot (vue de face, sauf le dos)
const L = 'l';
const VIEWS = {
  head: { v: '50 6 140 140', hi: [{ part: 'head' }] },
  neck: { v: '76 66 88 88', hi: [{ part: 'neck' }] },
  stomach: { v: '64 132 112 112', hi: [{ part: 'stomach' }] },
  back: { v: '56 100 128 150', hi: [{ part: 'back' }], back: true },
  arm: { v: '8 116 124 140', hi: [{ part: 'arm', side: L }] },
  arms: { v: '4 108 232 156', hi: [{ part: 'arm' }] },
  hand: { v: '12 184 74 74', hi: [{ part: 'hand', side: L }, { part: 'finger', side: L }] },
  hands: { v: '4 176 232 90', hi: [{ part: 'hand' }, { part: 'finger' }] },
  finger: { v: '12 184 74 74', hi: [{ part: 'finger', side: L, idx: 2 }] },
  fingers: { v: '12 184 74 74', hi: [{ part: 'finger', side: L }] },
  leg: { v: '72 236 50 124', hi: [{ part: 'leg', side: L }] },
  legs: { v: '64 236 112 124', hi: [{ part: 'leg' }] },
  foot: { v: '72 326 50 30', hi: [{ part: 'foot', side: L }, { part: 'toe', side: L }] },
  feet: { v: '70 322 100 38', hi: [{ part: 'foot' }, { part: 'toe' }] },
  toe: { v: '72 326 50 30', hi: [{ part: 'toe', side: L, idx: 0 }] },
  toes: { v: '72 326 50 30', hi: [{ part: 'toe', side: L }] },
};

// Image d'un mot (« hand », « hands »…) avec l'enfant du moment
export function bodyPic(key, C = current) {
  const c = VIEWS[key];
  const m = marker(c.hi, false);
  // On découpe exactement le cadrage : le reste du dessin (l'autre pied…) ne déborde pas dans l'image
  const [x, y, w, h] = c.v.split(' ');
  const id = `kid-${key}-${C.id}`;
  return `<svg class="kid" viewBox="${c.v}" aria-hidden="true"><clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/></clipPath>
    <g clip-path="url(#${id})">${c.back ? backSVG(m, C) : frontSVG(m, C)}</g></svg>`;
}

// Grand dessin à toucher : l'enfant de face (le dos est travaillé dans les autres jeux, avec son image)
export function bodyBoard(hi = [], C = current) {
  const m = marker(hi, true);
  return `<svg class="kid kid--board" viewBox="2 6 236 362">${frontSVG(m, C)}</svg>`;
}
