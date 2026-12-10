// Un enfant dessiné en SVG (de face et de dos) : chaque partie du corps peut être surlignée ou touchée.
const SKIN = '#f3c29c', SKIN_D = '#d9976c', HAIR = '#7a4a2a', SHIRT = '#7fd0f5', SHIRT_D = '#4fb3e3', SHORTS = '#8e6fd1';

// m(part, side, idx, hiable) → attributs data-part / class="hi"
function frontSVG(m) {
  let s = '';
  // Jambes
  s += `<rect x="88" y="254" width="22" height="94" rx="9" fill="${SKIN}" ${m('leg', 'l')}/>`;
  s += `<rect x="130" y="254" width="22" height="94" rx="9" fill="${SKIN}" ${m('leg', 'r')}/>`;
  // Pieds et orteils (le gros orteil côté intérieur)
  const TOES = [[107, 5.6], [99, 4.8], [91.5, 4.3], [84.5, 3.9], [78, 3.5]];
  for (const side of ['l', 'r']) {
    const X = (x) => (side === 'l' ? x : 240 - x);
    s += `<ellipse cx="${X(94)}" cy="352" rx="22" ry="11" fill="${SKIN}" stroke="${SKIN_D}" stroke-width="1.5" ${m('foot', side)}/>`;
    TOES.forEach(([x, r], i) => {
      s += `<circle cx="${X(x)}" cy="${360 - r / 3}" r="${r}" fill="${SKIN}" stroke="${SKIN_D}" stroke-width="1.5" ${m('toe', side, i)}/>`;
      if (m.touch) s += `<circle cx="${X(x)}" cy="${362}" r="${r + 1.5}" fill="transparent" ${m('toe', side, i, false)}/>`;
    });
  }
  // Bras, mains et doigts (sous le tee-shirt)
  for (const side of ['l', 'r']) {
    const sx = side === 'l' ? 80 : 160, ang = side === 'l' ? 28 : -28, k = side === 'l' ? 1 : -1;
    const FINGERS = [[66 * k, 9, 16, 9], [30 * k, 10, 21, 8], [9 * k, 10, 23, 8], [-11 * k, 10, 21, 8], [-32 * k, 9, 17, 7]];
    s += `<g transform="translate(${sx} 128) rotate(${ang})">`;
    s += `<rect x="-10" y="0" width="20" height="86" rx="10" fill="${SKIN}" ${m('arm', side)}/>`;
    s += '<g transform="translate(0 96)">';
    FINGERS.forEach(([a, y, h, w], i) => {
      s += `<rect x="${-w / 2}" y="${y}" width="${w}" height="${h}" rx="${w / 2}" transform="rotate(${a})" fill="${SKIN}" stroke="${SKIN_D}" stroke-width="1.5" ${m('finger', side, i)}/>`;
      if (m.touch) s += `<circle cy="${y + h - 2}" r="8" transform="rotate(${a})" fill="transparent" ${m('finger', side, i, false)}/>`;
    });
    s += `<circle r="15" fill="${SKIN}" stroke="${SKIN_D}" stroke-width="1.5" ${m('hand', side)}/>`;
    s += '</g></g>';
  }
  // Cou
  s += `<rect x="109" y="90" width="22" height="34" rx="6" fill="${SKIN}" ${m('neck')}/>`;
  // Tee-shirt (manches courtes) et ventre
  s += `<path d="M84 116 Q120 106 156 116 L180 150 L164 162 L158 152 L158 238 L82 238 L82 152 L76 162 L60 150 Z" fill="${SHIRT}" stroke="${SHIRT_D}" stroke-width="2"/>`;
  s += `<path d="M108 113 Q120 124 132 113" fill="none" stroke="${SHIRT_D}" stroke-width="3" stroke-linecap="round"/>`;
  s += `<ellipse cx="120" cy="204" rx="30" ry="24" fill="${SHIRT}" ${m('stomach')}/>`;
  // Short
  s += `<path d="M82 234 H158 V272 H124 L120 256 L116 272 H82 Z" fill="${SHORTS}"/>`;
  // Tête
  s += `<circle cx="80" cy="68" r="9" fill="${SKIN}" ${m('head')}/><circle cx="160" cy="68" r="9" fill="${SKIN}" ${m('head')}/>`;
  s += `<circle cx="120" cy="64" r="40" fill="${SKIN}" ${m('head')}/>`;
  s += `<path d="M79 62 C78 14 162 14 161 62 C156 46 142 36 124 38 C114 46 98 50 79 62 Z" fill="${HAIR}" ${m('head', null, null, false)}/>`;
  s += `<circle cx="105" cy="66" r="4.5" fill="#3b2f2a" ${m('head', null, null, false)}/><circle cx="135" cy="66" r="4.5" fill="#3b2f2a" ${m('head', null, null, false)}/>`;
  s += `<circle cx="97" cy="80" r="6" fill="#ff9e9e" opacity=".5" ${m('head', null, null, false)}/><circle cx="143" cy="80" r="6" fill="#ff9e9e" opacity=".5" ${m('head', null, null, false)}/>`;
  s += `<path d="M108 82 Q120 93 132 82" fill="none" stroke="#3b2f2a" stroke-width="3" stroke-linecap="round" ${m('head', null, null, false)}/>`;
  return s;
}

function backSVG(m) {
  let s = '';
  s += `<rect x="88" y="254" width="22" height="94" rx="9" fill="${SKIN}"/><rect x="130" y="254" width="22" height="94" rx="9" fill="${SKIN}"/>`;
  s += `<ellipse cx="99" cy="350" rx="15" ry="9" fill="${SKIN}" stroke="${SKIN_D}" stroke-width="1.5"/><ellipse cx="141" cy="350" rx="15" ry="9" fill="${SKIN}" stroke="${SKIN_D}" stroke-width="1.5"/>`;
  for (const [sx, ang] of [[80, 28], [160, -28]]) {
    s += `<g transform="translate(${sx} 128) rotate(${ang})"><rect x="-10" y="0" width="20" height="86" rx="10" fill="${SKIN}"/><circle cy="100" r="16" fill="${SKIN}" stroke="${SKIN_D}" stroke-width="1.5"/></g>`;
  }
  s += `<rect x="109" y="90" width="22" height="34" rx="6" fill="${SKIN}"/>`;
  s += `<path d="M84 116 Q120 106 156 116 L180 150 L164 162 L158 152 L158 238 L82 238 L82 152 L76 162 L60 150 Z" fill="${SHIRT}" stroke="${SHIRT_D}" stroke-width="2"/>`;
  s += `<path d="M86 122 Q120 112 154 122 L156 236 L84 236 Z" fill="${SHIRT}" ${m('back')}/>`;
  s += `<path d="M82 234 H158 V272 H124 L120 260 L116 272 H82 Z" fill="${SHORTS}"/>`;
  s += `<circle cx="80" cy="68" r="9" fill="${SKIN}"/><circle cx="160" cy="68" r="9" fill="${SKIN}"/>`;
  s += `<circle cx="120" cy="62" r="41" fill="${HAIR}"/><path d="M84 80 Q120 104 156 80" fill="${HAIR}"/>`;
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
  head: { v: '68 10 104 104', hi: [{ part: 'head' }] },
  neck: { v: '74 48 92 92', hi: [{ part: 'neck' }] },
  stomach: { v: '62 140 116 116', hi: [{ part: 'stomach' }] },
  back: { v: '52 92 136 160', hi: [{ part: 'back' }], back: true },
  arm: { v: '-6 104 132 132', hi: [{ part: 'arm', side: L }] },
  arms: { v: '-14 96 268 160', hi: [{ part: 'arm' }] },
  hand: { v: '-8 172 84 84', hi: [{ part: 'hand', side: L }, { part: 'finger', side: L }] },
  hands: { v: '-14 160 268 100', hi: [{ part: 'hand' }, { part: 'finger' }] },
  finger: { v: '-8 172 84 84', hi: [{ part: 'finger', side: L, idx: 2 }] },
  fingers: { v: '-8 172 84 84', hi: [{ part: 'finger', side: L }] },
  leg: { v: '62 236 62 124', hi: [{ part: 'leg', side: L }] },
  legs: { v: '58 236 124 124', hi: [{ part: 'leg' }] },
  foot: { v: '68 328 54 44', hi: [{ part: 'foot', side: L }, { part: 'toe', side: L }] },
  feet: { v: '64 326 112 48', hi: [{ part: 'foot' }, { part: 'toe' }] },
  toe: { v: '68 328 54 44', hi: [{ part: 'toe', side: L, idx: 0 }] },
  toes: { v: '68 328 54 44', hi: [{ part: 'toe', side: L }] },
};

// Image d'un mot (« hand », « hands »…)
export function bodyPic(key) {
  const c = VIEWS[key];
  const m = marker(c.hi, false);
  // On découpe exactement le cadrage : le reste du dessin (l'autre pied…) ne déborde pas dans l'image
  const [x, y, w, h] = c.v.split(' ');
  return `<svg class="kid" viewBox="${c.v}" aria-hidden="true"><clipPath id="kid-${key}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/></clipPath>
    <g clip-path="url(#kid-${key})">${c.back ? backSVG(m) : frontSVG(m)}</g></svg>`;
}

// Grand dessin à toucher : l'enfant de face, et de dos en plus petit
export function bodyBoard(hi = []) {
  const m = marker(hi, true);
  return `<svg class="kid kid--board" viewBox="-10 14 396 366">
    <g>${frontSVG(m)}</g>
    <g transform="translate(258 150) scale(0.52)">${backSVG(m)}</g>
    <text x="320" y="352" text-anchor="middle" class="kid__cap">de dos</text>
  </svg>`;
}
