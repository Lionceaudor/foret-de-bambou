// Un enfant dessiné en SVG, style « flat design » (de face et de dos) :
// chaque partie du corps peut être surlignée ou touchée.
const C = {
  skin: '#f7cba9', skinD: '#e9ad87', hair: '#4a3226', hairL: '#6b4a37',
  shirt: '#2bb3a3', shirtD: '#1f968a', shorts: '#3f5bb5', shortsD: '#334a96',
  eye: '#3a2a22', cheek: '#f59a8b', mouth: '#a3443a', leaf: '#c8f07a',
};

// m(part, side, idx, hiable) → attributs data-part / class="hi"
function frontSVG(m) {
  let s = '';
  // Ombre au sol
  s += '<ellipse cx="120" cy="356" rx="70" ry="8" fill="#000" opacity=".07"/>';
  // Jambes
  s += `<rect x="87" y="250" width="22" height="88" rx="11" fill="${C.skin}" ${m('leg', 'l')}/>`;
  s += `<rect x="131" y="250" width="22" height="88" rx="11" fill="${C.skin}" ${m('leg', 'r')}/>`;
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
  // Short
  s += `<path d="M80 220 H160 V258 Q160 263 155 263 H127 L120 242 L113 263 H85 Q80 263 80 258 Z" fill="${C.shorts}"/>`;
  s += `<path d="M120 226 V242" stroke="${C.shortsD}" stroke-width="3" stroke-linecap="round"/>`;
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
    // manche courte
    s += `<rect x="-13" y="-6" width="26" height="30" rx="11" fill="${C.shirt}"/>`;
    s += '</g>';
  }
  // Cou
  s += `<rect x="110" y="104" width="20" height="30" rx="8" fill="${C.skinD}" ${m('neck')}/>`;
  // Tee-shirt, petite feuille de bambou, et ventre
  s += `<path d="M82 136 Q82 124 96 124 H144 Q158 124 158 136 L160 220 Q160 228 152 228 H88 Q80 228 80 220 Z" fill="${C.shirt}"/>`;
  s += `<path d="M105 124 Q120 142 135 124 Z" fill="${C.skinD}" ${m('neck', null, null, false)}/>`;
  s += `<path d="M142 152 q10 -12 4 -20 q-10 6 -4 20 z" fill="${C.leaf}"/>`;
  s += `<ellipse cx="120" cy="190" rx="27" ry="22" fill="${C.shirt}" ${m('stomach')}/>`;
  // Tête (surlignée par un cercle autour, pour ne pas peindre le visage en jaune)
  const hd = m('head', null, null, false);
  const headOn = m('head').includes('hi');
  s += '<g transform="translate(0 -5)">';
  s += `<circle cx="74" cy="80" r="10" fill="${C.skinD}" ${hd}/><circle cx="166" cy="80" r="10" fill="${C.skinD}" ${hd}/>`;
  s += `<circle cx="120" cy="74" r="46" fill="${C.skin}" ${hd}/>`;
  s += `<path d="M73 78 C66 34 98 20 122 22 C152 22 174 40 167 80 C162 62 150 50 134 48 C126 58 104 64 84 62 C79 66 76 72 73 78 Z" fill="${C.hair}" ${hd}/>`;
  s += `<path d="M118 24 C122 12 136 10 140 16 C132 16 126 20 124 26 Z" fill="${C.hair}" ${hd}/>`;
  s += `<path d="M96 38 C108 30 126 30 136 38" fill="none" stroke="${C.hairL}" stroke-width="3" stroke-linecap="round" ${hd}/>`;
  // Visage
  s += `<ellipse cx="104" cy="82" rx="4.5" ry="6" fill="${C.eye}" ${hd}/><ellipse cx="136" cy="82" rx="4.5" ry="6" fill="${C.eye}" ${hd}/>`;
  s += `<circle cx="105.5" cy="79.5" r="1.6" fill="#fff" ${hd}/><circle cx="137.5" cy="79.5" r="1.6" fill="#fff" ${hd}/>`;
  s += `<circle cx="94" cy="96" r="7" fill="${C.cheek}" opacity=".45" ${hd}/><circle cx="146" cy="96" r="7" fill="${C.cheek}" opacity=".45" ${hd}/>`;
  s += `<path d="M110 97 Q120 110 130 97 Z" fill="${C.mouth}" ${hd}/>`;
  if (headOn) s += '<circle cx="120" cy="70" r="57" fill="none" stroke="#ffc107" stroke-width="6" class="ring"/>';
  s += '</g>';
  return s;
}

function backSVG(m) {
  let s = '';
  s += '<ellipse cx="120" cy="356" rx="70" ry="8" fill="#000" opacity=".07"/>';
  s += `<rect x="87" y="250" width="22" height="88" rx="11" fill="${C.skin}"/><rect x="131" y="250" width="22" height="88" rx="11" fill="${C.skin}"/>`;
  s += `<ellipse cx="99" cy="340" rx="14" ry="9" fill="${C.skinD}"/><ellipse cx="141" cy="340" rx="14" ry="9" fill="${C.skinD}"/>`;
  s += `<path d="M80 220 H160 V258 Q160 263 155 263 H127 L120 246 L113 263 H85 Q80 263 80 258 Z" fill="${C.shorts}"/>`;
  for (const [sx, ang] of [[90, 25], [150, -25]]) {
    s += `<g transform="translate(${sx} 134) rotate(${ang})"><rect x="-10" y="0" width="20" height="84" rx="10" fill="${C.skin}"/><circle cy="96" r="15" fill="${C.skin}"/>`
      + `<rect x="-13" y="-6" width="26" height="30" rx="11" fill="${C.shirt}"/></g>`;
  }
  s += `<rect x="110" y="108" width="20" height="24" rx="8" fill="${C.skinD}"/>`;
  s += `<path d="M82 136 Q82 124 96 124 H144 Q158 124 158 136 L160 220 Q160 228 152 228 H88 Q80 228 80 220 Z" fill="${C.shirt}" ${m('back')}/>`;
  s += `<circle cx="74" cy="80" r="10" fill="${C.skinD}"/><circle cx="166" cy="80" r="10" fill="${C.skinD}"/>`;
  s += `<circle cx="120" cy="72" r="47" fill="${C.hair}"/><path d="M80 92 Q120 124 160 92 Q150 112 120 114 Q90 112 80 92 Z" fill="${C.hair}"/>`;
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
  head: { v: '62 16 116 116', hi: [{ part: 'head' }] },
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
  return `<svg class="kid kid--board" viewBox="4 14 352 352">
    <g>${frontSVG(m)}</g>
    <g transform="translate(232 150) scale(0.5)">${backSVG(m)}</g>
    <text x="292" y="342" text-anchor="middle" class="kid__cap">de dos</text>
  </svg>`;
}
