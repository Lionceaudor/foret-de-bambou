// La Forêt de Bambou — point d'entrée, navigation et écrans principaux.
import * as store from './store.js';
import { sfx } from './sound.js';
import { mahanaSVG, look, TABS, CATALOG, findItem } from './mahana.js';
import { isNoel, dodos, garlandHTML, snowHTML } from './noel.js';
import { AMIS, amiOf, amiSVG, amiProgress, checkAmis, unlockOf } from './amis.js';
import { world, worldsFor, findLevel, isUnlocked } from './worlds.js';
import { badgesFor, checkBadges } from './badges.js';
import { sayFr } from './anglais/voice.js';
import { esc, modal, coinsHTML, starsHTML, confirmDialog, showBadges, showAmis, parentGate } from './ui.js';
import { confetti } from './confetti.js';

// Safari (iPhone) ignore user-scalable=no : on bloque le pincement à la main
document.addEventListener('gesturestart', (e) => e.preventDefault());

const root = document.getElementById('app');
const AVATARS = ['🐼', '🦊', '🐰', '🐨', '🦉', '🐢', '🦔', '🐸', '🦋', '🐿️', '🐱', '🦄'];

export function nav(hash) {
  if (location.hash === hash) route(); else location.hash = hash;
}

function route() {
  const hash = location.hash || '#/';
  const p = store.current();
  const [, page, arg] = hash.split('/');
  window.scrollTo(0, 0);
  document.querySelector('.snow')?.remove();
  document.querySelectorAll('.modal').forEach((m) => m.remove()); // ferme les fenêtres restées ouvertes

  document.querySelector('.mainnav')?.remove();
  if (page === 'nouveau') return renderNewProfile();
  if (!p || page === 'profils' || page === '' || page === undefined) {
    if (!store.getState().profiles.length) return renderNewProfile(true);
    if (!p || page === 'profils') return renderProfiles();
  }
  switch (page) {
    case 'monde': return world(arg) ? renderMap(p, world(arg)) : nav('#/accueil');
    case 'lecon': {
      const f = findLevel(arg);
      return f ? f.w.lesson(root, f.level, p, nav) : nav('#/accueil');
    }
    case 'jeu': {
      const f = findLevel(arg);
      return f ? f.w.game(root, f.level, p, nav) : nav('#/accueil');
    }
    case 'garde-robe': return renderShop(p, arg);
    case 'amis': return renderAmis(p);
    case 'badges': return renderBadges(p);
    case 'options': return renderOptions(p);
    case 'modifier': return renderNewProfile(false, p);
    default: return renderHome(p);
  }
}

// ---------- Profils ----------

function renderProfiles() {
  const { profiles } = store.getState();
  root.innerHTML = `
  <div class="screen profiles">
    <div class="hero">
      ${mahanaSVG({ mood: 'happy', size: 130 })}
      <h1 class="logo">La Forêt<br>de Bambou</h1>
      <p class="hero__sub">Qui vient jouer avec Mahana ?</p>
    </div>
    <div class="profile-list">
      ${profiles.map((p) => `
        <button class="profile" data-id="${p.id}">
          <span class="profile__avatar">${p.avatar}</span>
          <span class="profile__name">${esc(p.name)}</span>
          <span class="profile__meta"><b class="classe-tag">${store.classeOf(p)}</b> ⭐ ${store.totalStars(p)} · 🪙 ${p.coins}</span>
        </button>`).join('')}
      <button class="profile profile--add" data-add><span class="profile__avatar">➕</span><span class="profile__name">Ajouter</span></button>
    </div>
    <button class="link-btn" data-manage>🗑️ Supprimer un profil</button>
  </div>`;
  root.querySelectorAll('[data-id]').forEach((b) => (b.onclick = () => { sfx.tap(); store.selectProfile(b.dataset.id); nav('#/accueil'); }));
  root.querySelector('[data-add]').onclick = () => { sfx.tap(); nav('#/nouveau'); };
  root.querySelector('[data-manage]').onclick = async () => {
    sfx.tap();
    if (!(await parentGate('Pour supprimer un profil, demande à un adulte.'))) return;
    root.classList.add('is-managing');
    root.querySelector('.hero__sub').textContent = 'Touche le profil à supprimer';
    root.querySelectorAll('[data-id]').forEach((b) => {
      b.onclick = async () => {
        const p = store.getState().profiles.find((x) => x.id === b.dataset.id);
        if (await confirmDialog(`Supprimer le profil de <b>${esc(p.name)}</b> ?<br><small>Toute sa progression sera effacée.</small>`, 'Supprimer', 'Annuler')) {
          store.deleteProfile(p.id);
        }
        root.classList.remove('is-managing');
        renderProfiles();
      };
    });
  };
}

// Nouveau profil, ou modification du prénom, de l'animal et de la classe (edit = le joueur)
function renderNewProfile(first = false, edit = null) {
  let avatar = edit?.avatar || AVATARS[0];
  let classe = edit ? store.classeOf(edit) : null; // pour un nouveau profil, la classe est choisie exprès
  root.innerHTML = `
  <div class="screen newprofile">
    ${first ? '' : `<header class="topbar"><button class="icon-btn" data-back aria-label="Retour">←</button><h1 class="topbar__title">${edit ? 'Modifier' : 'Nouveau profil'}</h1><span class="topbar__spacer"></span></header>`}
    <div class="talk">
      ${mahanaSVG({ mood: 'cheer', size: 96 })}
      <div class="bubble" data-bubble>${first ? 'Bienvenue dans ma forêt ! Je suis <b>Mahana</b> 🐼<br>Comment tu t\'appelles&nbsp;?' : edit ? 'Tu veux changer de prénom, d\'animal ou de classe ?' : 'Un nouvel ami !<br>Comment tu t\'appelles&nbsp;?'}</div>
    </div>
    <form class="card form" data-form>
      <label class="form__label" for="name">Ton prénom</label>
      <input id="name" class="input" maxlength="20" autocomplete="off" autocapitalize="words" required placeholder="Ton prénom" value="${edit ? esc(edit.name) : ''}">
      <span class="form__label">Choisis ton animal</span>
      <div class="avatar-grid">${AVATARS.map((a) => `<button type="button" class="avatar ${a === avatar ? 'is-on' : ''}" data-a="${a}">${a}</button>`).join('')}</div>
      <span class="form__label">Ta classe</span>
      <div class="classe-pick" role="radiogroup">${store.CLASSES.map((c) => `<button type="button" class="classe ${c.id === classe ? 'is-on' : ''}" role="radio" aria-checked="${c.id === classe}" data-c="${c.id}"><b>${c.name}</b><small>${c.sub}</small></button>`).join('')}</div>
      ${edit ? '<small class="form__note">Changer de classe garde les étoiles, les pièces et la garde-robe.</small>' : ''}
      <button class="btn btn--big btn--block" type="submit">${edit ? 'Enregistrer ✔' : 'C\'est moi ! ✨'}</button>
    </form>
  </div>`;
  root.querySelector('[data-back]')?.addEventListener('click', () => { sfx.tap(); nav(edit ? '#/options' : '#/profils'); });
  root.querySelectorAll('[data-a]').forEach((b) => (b.onclick = () => {
    sfx.tap();
    avatar = b.dataset.a;
    root.querySelectorAll('[data-a]').forEach((x) => x.classList.toggle('is-on', x === b));
  }));
  root.querySelectorAll('[data-c]').forEach((b) => (b.onclick = () => {
    sfx.tap();
    classe = b.dataset.c;
    root.querySelectorAll('[data-c]').forEach((x) => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-checked', x === b); });
  }));
  root.querySelector('[data-form]').onsubmit = (e) => {
    e.preventDefault();
    const name = root.querySelector('#name').value.trim();
    if (!name) return;
    if (!classe) {
      sfx.oops();
      root.querySelector('[data-bubble]').innerHTML = 'Dernière question : tu es en quelle <b>classe</b> ? 🎒';
      const pickEl = root.querySelector('.classe-pick');
      pickEl.classList.remove('shake'); void pickEl.offsetWidth; pickEl.classList.add('shake');
      return;
    }
    if (edit) { store.updateProfile(edit, name, avatar, classe); sfx.tap(); return nav('#/options'); }
    store.newProfile(name, avatar, classe);
    sfx.win();
    confetti({ count: 80 });
    nav('#/accueil');
  };
}

// ---------- Cadre des écrans principaux : barre du haut et menu du bas ----------

// Pas de prénom en haut (il peut être long) : l'animal du joueur, ses étoiles, ses pièces et les options
function header(p) {
  return `
  <header class="topbar topbar--main">
    <button class="me" data-me aria-label="Changer de joueur"><span class="me__avatar">${p.avatar}</span></button>
    <span class="me__stats">⭐ <b>${store.totalStars(p)}</b></span>
    <span data-coins>${coinsHTML(p.coins)}</span>
    <button class="icon-btn" data-options aria-label="Options">⚙️</button>
  </header>`;
}

const TABBAR = [['#/accueil', '🌳', 'Mondes'], ['#/garde-robe', '🎀', 'Garde-robe'], ['#/amis', '🐾', 'Amis'], ['#/badges', '🏆', 'Badges']];

// Le menu du bas est placé hors de l'écran (qui s'anime en entrant) pour rester bien fixe
function mainFrame(p, active, html) {
  root.innerHTML = `<div class="screen screen--main">${header(p)}${html}</div>`;
  document.querySelector('.mainnav')?.remove();
  const bar = document.createElement('nav');
  bar.className = 'mainnav';
  bar.innerHTML = TABBAR.map(([h, e, t]) => `<button class="${h === active ? 'is-on' : ''}" data-go="${h}"><span>${e}</span>${t}</button>`).join('');
  document.body.append(bar);
  bar.querySelectorAll('[data-go]').forEach((b) => (b.onclick = () => { if (b.dataset.go !== active) { sfx.tap(); nav(b.dataset.go); } }));
  root.querySelector('[data-me]').onclick = () => { sfx.tap(); nav('#/profils'); };
  root.querySelector('[data-options]').onclick = () => { sfx.tap(); nav('#/options'); };
}

// Mahana et l'ami qui l'accompagne
function duo(p, size, mood = 'happy', hat) {
  const f = p.friend && amiOf(p.friend);
  return `<div class="duo">${mahanaSVG({ mood, ...look(p), ...(hat ? { hat } : {}), size })}${f ? amiSVG(f, Math.round(size * 0.62), { cls: 'duo__ami' }) : ''}</div>`;
}

// ---------- Accueil : les mondes ----------

const spokenHello = new Set();

function renderHome(p) {
  const hour = new Date().getHours();
  const hello = hour < 12 ? 'Bonjour' : hour < 18 ? 'Coucou' : 'Bonsoir';
  const f = p.friend && amiOf(p.friend);
  const noel = isNoel();
  const n = dodos();
  // Du 1er au 25 décembre : guirlande, neige, bonnet de Noël et nombre de dodos avant Noël
  const msg = !noel ? `${hello} <b>${esc(p.name)}</b> ! 🌿<br>${f ? `${esc(f.name)} et moi, on t'attendait !` : 'Où allons-nous aujourd\'hui ?'}`
    : n === 0 ? `<b>Joyeux Noël ${esc(p.name)} !</b> 🎄🎁<br>${f ? `${esc(f.name)} et moi, on` : 'On'} te fait plein de bisous !`
    : `${hello} <b>${esc(p.name)}</b> ! 🎄<br>Plus que <span class="dodos">${n}</span> dodo${n > 1 ? 's' : ''} avant Noël !`;
  mainFrame(p, '#/accueil', `
    ${noel ? garlandHTML() : ''}
    <div class="talk talk--home">
      ${duo(p, 72, 'happy', noel ? 'noel' : null)}
      <div class="bubble">${msg}</div>
    </div>
    <div class="worlds worlds--${store.classeOf(p).toLowerCase()}">
      ${worldsFor(p).map((w) => `
        <button class="world ${w.open ? '' : 'is-soon'}" style="--c:${w.color}" ${w.open ? `data-world="${w.id}"` : 'disabled'}>
          <span class="world__emoji">${w.emoji}</span>
          <b class="world__name">${w.name}</b>
          <small class="world__topic">${w.short || w.topic}</small>
          ${w.open ? `<span class="world__go">${worldProgress(p, w.id)}</span>` : '<span class="world__go world__go--soon">Bientôt 🔒</span>'}
        </button>`).join('')}
    </div>`);
  root.querySelectorAll('[data-world]').forEach((b) => (b.onclick = () => { sfx.tap(); nav(`#/monde/${b.dataset.world}`); }));
  if (noel) document.body.insertAdjacentHTML('beforeend', snowHTML());
  // Au CP, Mahana dit bonjour à voix haute (une fois par visite)
  if (store.classeOf(p) === 'CP' && !spokenHello.has(p.id)) { spokenHello.add(p.id); setTimeout(() => sayFr(msg), 500); }
  // Amis déjà mérités (progression d'avant leur arrivée, ou badge gagné ailleurs)
  const fresh = checkAmis(p);
  if (fresh.length) { store.save(); setTimeout(() => showAmis(fresh).then(() => nav('#/accueil')), 400); }
}

function worldProgress(p, id) {
  const lv = world(id).levels.filter((l) => !l.soon);
  const s = lv.reduce((n, l) => n + store.levelStars(p, l.id), 0);
  return `⭐ ${s}/${lv.length * 3}`;
}

// ---------- Carte d'un monde (un sentier par chapitre) ----------

// Rose des vents (carte d'explorateur)
const COMPASS = `<svg class="compass" viewBox="-50 -50 100 100" aria-hidden="true">
  <circle r="44" fill="none" stroke="#6b4423" stroke-width="2"/><circle r="38" fill="none" stroke="#6b4423" stroke-width="1" stroke-dasharray="2 4"/>
  <path d="M0 -40 L7 -7 L0 0 Z M0 40 L-7 7 L0 0 Z M40 0 L7 7 L0 0 Z M-40 0 L-7 -7 L0 0 Z" fill="#6b4423"/>
  <path d="M0 -40 L-7 -7 L0 0 Z M0 40 L7 7 L0 0 Z M40 0 L7 -7 L0 0 Z M-40 0 L-7 7 L0 0 Z" fill="#c9a46a"/>
  <text y="-46" text-anchor="middle" font-size="12" font-weight="800" fill="#c0392b" font-family="Baloo 2, sans-serif">N</text>
</svg>`;

function renderMap(p, w) {
  const stars = (id) => store.levelStars(p, id);
  const L = w.levels;
  const currentIdx = L.findIndex((l, i) => isUnlocked(w, i, stars) && !stars(l.id));
  const sections = w.chapters
    ? w.chapters.map((c) => ({ c, idx: L.map((l, i) => (l.chapter === c.id ? i : -1)).filter((i) => i >= 0) }))
    : [{ c: null, idx: L.map((_, i) => i) }];
  const ROW = 118;
  const explorer = w.id === 'anglais';

  const trail = ({ c, idx }) => {
    const pts = idx.map((_, k) => ({ x: [50, 75, 50, 25][k % 4], y: 110 + k * ROW }));
    // Carte d'explorateur : le sentier mène à un trésor en fin de chapitre
    const chest = explorer && c ? { x: [50, 75, 50, 25][idx.length % 4], y: 110 + (idx.length - 1) * ROW + 92 } : null;
    if (chest) pts.push(chest);
    const height = 60 + idx.length * ROW + (chest ? 70 : 0);
    const path = pts.map((pt, k) => (k === 0 ? `M ${pt.x} ${pt.y}` : `C ${pts[k - 1].x} ${pts[k - 1].y + ROW / 2}, ${pt.x} ${pt.y - ROW / 2}, ${pt.x} ${pt.y}`)).join(' ');
    return `
    ${c ? `<h2 class="chapter"><span class="chapter__emoji">${c.emoji}</span><span><b>${esc(c.title)}</b><small>${esc(c.subtitle)}</small></span></h2>` : ''}
    <div class="trail" style="height:${height}px">
      <svg class="trail__path" viewBox="0 0 100 ${height}" preserveAspectRatio="none">
        <path d="${path}" vector-effect="non-scaling-stroke"/>
      </svg>
      ${idx.map((i, k) => {
        const l = L[i];
        const unlocked = isUnlocked(w, i, stars);
        const st = stars(l.id);
        const cls = l.soon ? 'is-soon' : !unlocked ? 'is-locked' : st ? 'is-done' : 'is-current';
        const side = pts[k].x >= 50 ? 'left' : 'right';
        return `
        <div class="node-wrap" style="left:${pts[k].x}%;top:${pts[k].y}px">
          <button class="node ${cls}" ${unlocked ? `data-level="${l.id}"` : `data-locked="${l.soon ? 'soon' : 'lock'}"`} aria-label="${esc(l.title)}">
            <span class="node__emoji">${l.soon || !unlocked ? '🔒' : l.emoji}</span>
          </button>
          <div class="node__label node__label--${side}"><b>${k + 1}. ${esc(l.title)}</b>${l.soon ? '<small>Bientôt !</small>' : starsHTML(st)}</div>
          ${i === currentIdx ? `<div class="node__mahana">${mahanaSVG({ mood: 'happy', ...look(p), size: 58 })}</div>` : ''}
        </div>`;
      }).join('')}
      ${chest ? `<div class="treasure ${idx.every((i) => stars(L[i].id)) ? 'is-open' : ''}" style="left:${chest.x}%;top:${chest.y}px"><span class="treasure__x">✕</span><span class="treasure__chest">${idx.every((i) => stars(L[i].id)) ? '💎' : '🎁'}</span></div>` : ''}
    </div>`;
  };

  root.innerHTML = `
  <div class="screen map map--${w.id}">
    ${explorer ? COMPASS : ''}
    <header class="topbar">
      <button class="icon-btn" data-back aria-label="Retour">←</button>
      <h1 class="topbar__title">${w.emoji} ${esc(w.name)}</h1>
      ${coinsHTML(p.coins)}
    </header>
    ${sections.map(trail).join('')}
  </div>`;
  root.querySelector('[data-back]').onclick = () => { sfx.tap(); nav('#/accueil'); };
  root.querySelectorAll('[data-level]').forEach((b) => (b.onclick = () => { sfx.tap(); nav(`#/lecon/${b.dataset.level}`); }));
  root.querySelectorAll('[data-locked]').forEach((b) => (b.onclick = () => {
    sfx.oops();
    b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
  }));
  // Fait défiler jusqu'au niveau en cours
  const cur = root.querySelector('.is-current');
  if (cur) setTimeout(() => cur.scrollIntoView({ block: 'center', behavior: 'smooth' }), 150);
}

// ---------- Garde-robe de Mahana (un onglet par type d'objet) ----------

let shopTab = 'hat';

function renderShop(p, tab = shopTab, preview = null) {
  shopTab = TABS.some((t) => t.id === tab) ? tab : 'hat';
  const T = TABS.find((t) => t.id === shopTab);
  const worn = (a) => (a.kind === 'fur' ? p.fur === a.id : a.kind === 'decor' ? p.decor === a.id : p.wear[a.kind] === a.id);
  // Tenue affichée : celle du joueur, ou l'aperçu d'un objet pas encore acheté
  const L = { ...look(p), decor: p.decor };
  if (preview) L[preview.kind] = preview.id;
  const card = (a) => {
    const owned = p.owned.includes(a.id);
    const on = worn(a);
    const icon = a.kind === 'fur'
      ? `<span class="item__swatch" style="--dark:${a.dark};--face:${a.face}"></span>`
      : a.kind === 'decor' ? `<span class="item__decor decor decor--${a.id}"></span>`
      : `<span class="item__emoji">${a.emoji}</span>`;
    return `<button class="item ${on ? 'is-on' : ''} ${!owned && p.coins < a.price ? 'is-poor' : ''}" data-item="${a.id}">
      ${icon}
      <span class="item__name">${esc(a.name)}</span>
      <span class="item__price">${on ? (T.removable ? 'Enlever ✖' : 'Porté ✔') : owned ? 'Mettre' : `🪙 ${a.price}`}</span>
    </button>`;
  };
  const items = CATALOG.filter((a) => a.kind === shopTab);
  const f = p.friend && amiOf(p.friend);
  mainFrame(p, '#/garde-robe', `
    <div class="shop__stage decor decor--${L.decor}">
      ${mahanaSVG({ mood: 'cheer', hat: L.hat, eyes: L.eyes, neck: L.neck, fur: L.fur, size: 150 })}
      ${f ? amiSVG(f, 70, { cls: 'shop__ami' }) : ''}
    </div>
    <div class="tabs" role="tablist">
      ${TABS.map((t) => `<button class="tab ${t.id === shopTab ? 'is-on' : ''}" role="tab" data-tab="${t.id}">${t.emoji} ${t.name}</button>`).join('')}
    </div>
    <div class="shop__grid">${items.map(card).join('')}</div>`);
  const redraw = (pv) => renderShop(p, shopTab, pv);
  root.querySelectorAll('[data-tab]').forEach((b) => (b.onclick = () => { sfx.tap(); shopTab = b.dataset.tab; redraw(); }));
  root.querySelector('.tab.is-on')?.scrollIntoView({ inline: 'center', block: 'nearest' });
  root.querySelectorAll('[data-item]').forEach((b) => (b.onclick = async () => {
    const a = findItem(b.dataset.item);
    const wear = () => {
      if (a.kind === 'fur') p.fur = a.id;
      else if (a.kind === 'decor') p.decor = a.id;
      else p.wear[a.kind] = a.id;
    };
    if (p.owned.includes(a.id)) {
      sfx.tap();
      if (T.removable && worn(a)) p.wear[a.kind] = null; else wear();
      store.save(); return redraw();
    }
    if (p.coins < a.price) {
      sfx.oops();
      redraw(a); // aperçu
      await confirmDialog(`Il te faut encore <b>${a.price - p.coins} 🪙</b> pour ${esc(a.name.toLowerCase())}.<br>Joue encore un peu, tu vas y arriver ! 💪`, 'D\'accord', 'Retour');
      return redraw();
    }
    redraw(a);
    if (await confirmDialog(`Offrir <b>${esc(a.name.toLowerCase())}</b> à Mahana pour <b>${a.price} 🪙</b> ?`, 'Oui ! 🎁', 'Non')) {
      p.coins -= a.price; p.owned.push(a.id); wear();
      const fresh = checkBadges(p);
      const amis = checkAmis(p);
      store.save(); sfx.win(); confetti({ count: 90 });
      redraw();
      showBadges(fresh).then(() => showAmis(amis)).then(() => { if (amis.length) redraw(); });
    } else redraw();
  }));
}

// ---------- Les amis de Mahana ----------

function renderAmis(p) {
  p.amis = p.amis || [];
  const f = p.friend && amiOf(p.friend);
  mainFrame(p, '#/amis', `
    <h1 class="page-title">🐾 Les amis de Mahana <span class="page-title__count">${p.amis.length}/${AMIS.length}</span></h1>
    <div class="ami-grid">
      ${AMIS.map((a) => {
        if (p.amis.includes(a.id)) {
          const on = p.friend === a.id;
          return `<button class="ami-card ${on ? 'is-on' : ''}" data-ami="${a.id}">
            ${amiSVG(a, 84)}<b>${esc(a.name)}</b><small>${esc(a.animal)}</small>
            <span class="ami-card__act">${on ? 'Avec Mahana ✔' : 'Inviter'}</span></button>`;
        }
        const g = amiProgress(p, a);
        return `<div class="ami-card is-locked">
          ${amiSVG(a, 84, { locked: true })}<b>???</b><small>${esc(unlockOf(p, a))}</small>
          <span class="ami-card__bar"><i style="width:${Math.round((g.n / g.goal) * 100)}%"></i></span>
          <small>${g.n}/${g.goal} ${g.unit}</small></div>`;
      }).join('')}
    </div>
    ${f ? `<div class="fact">${amiSVG(f, 54)}<span><b>Le savais-tu ?</b> ${esc(f.fact)}</span></div>`
      : '<div class="fact"><span>🌱 Gagne des étoiles pour rencontrer ton premier ami !</span></div>'}`);
  root.querySelectorAll('[data-ami]').forEach((b) => (b.onclick = () => {
    sfx.tap();
    p.friend = p.friend === b.dataset.ami ? null : b.dataset.ami;
    store.save();
    renderAmis(p);
  }));
}

// ---------- Badges ----------

function renderBadges(p) {
  mainFrame(p, '#/badges', `
    <h1 class="page-title">🏆 Mes badges <span class="page-title__count">${badgesFor(p).filter((b) => p.badges.includes(b.id)).length}/${badgesFor(p).length}</span></h1>
    <div class="badge-grid">
      ${badgesFor(p).map((b) => {
        const has = p.badges.includes(b.id);
        return `<div class="badge ${has ? 'is-on' : ''}">
          <span class="badge__emoji">${has ? b.emoji : '❔'}</span>
          <b>${esc(b.name)}</b><small>${esc(b.desc)}</small></div>`;
      }).join('')}
    </div>`);
}

// ---------- Options : joueur, son, progression ----------

function renderOptions(p) {
  const st = store.getState();
  const mins = Math.round((p.stats.seconds || 0) / 60);
  const time = mins >= 60 ? `${Math.floor(mins / 60)} h ${String(mins % 60).padStart(2, '0')}` : `${mins} min`;
  const toggle = (key, on, title, sub) => `
    <button class="opt-row" data-toggle="${key}" role="switch" aria-checked="${on}">
      <span class="opt-row__txt"><b>${title}</b><small>${sub}</small></span><span class="switch ${on ? 'is-on' : ''}"></span></button>`;
  root.innerHTML = `
  <div class="screen settings">
    <header class="topbar"><button class="icon-btn" data-back aria-label="Retour">←</button><h1 class="topbar__title">⚙️ Options</h1><span class="topbar__spacer"></span></header>
    <section class="opt">
      <h2>👤 Joueur</h2>
      <button class="opt-row" data-edit><span class="opt-row__icon">${p.avatar}</span><span class="opt-row__txt"><b>${esc(p.name)}</b><small>Classe : ${store.classeOf(p)} · prénom, animal ou classe</small></span><span class="pill">Modifier</span></button>
      <button class="opt-row" data-players><span class="opt-row__icon">👥</span><span class="opt-row__txt"><b>Changer de joueur</b><small>${st.profiles.length} profil${st.profiles.length > 1 ? 's' : ''} sur cet appareil</small></span><span class="pill">Profils</span></button>
    </section>
    <section class="opt">
      <h2>🔊 Son</h2>
      ${toggle('sfx', !st.muted, 'Bruitages', 'Pièces, bravo, confettis…')}
      ${toggle('voice', !st.voiceOff, 'Voix', store.classeOf(p) === 'CP' ? 'Les consignes lues à voix haute toutes seules' : 'Les mots anglais lus à voix haute tout seuls')}
    </section>
    <section class="opt">
      <h2>📈 Progression</h2>
      <div class="opt-stats">
        <div><b>${store.totalStars(p)} ⭐</b><small>étoiles</small></div>
        <div><b>${time}</b><small>de jeu</small></div>
        <div><b>${p.stats.correct}</b><small>bonnes réponses</small></div>
      </div>
      <button class="opt-row" data-reset-world><span class="opt-row__txt"><b>Recommencer un monde</b><small>Remet ses étoiles à zéro, garde les pièces et les objets</small></span><span class="pill">Choisir</span></button>
      <button class="opt-row opt-row--danger" data-reset-all><span class="opt-row__txt"><b>Tout effacer</b><small>Étoiles, pièces, garde-robe, amis et badges</small></span><span class="pill pill--red">Effacer</span></button>
    </section>
  </div>`;
  root.querySelector('[data-back]').onclick = () => { sfx.tap(); nav('#/accueil'); };
  root.querySelector('[data-edit]').onclick = () => { sfx.tap(); nav('#/modifier'); };
  root.querySelector('[data-players]').onclick = () => { sfx.tap(); nav('#/profils'); };
  root.querySelectorAll('[data-toggle]').forEach((b) => (b.onclick = () => {
    if (b.dataset.toggle === 'sfx') store.setMuted(!st.muted); else store.setVoiceOff(!st.voiceOff);
    sfx.tap();
    renderOptions(p);
  }));
  root.querySelector('[data-reset-world]').onclick = async () => {
    sfx.tap();
    const open = worldsFor(p).filter((w) => w.open);
    const id = await new Promise((resolve) => {
      const m = modal(`<p class="modal__text">Quel monde recommencer ?</p>
        <div class="pick">${open.map((w) => `<button class="world world--pick" style="--c:${w.color}" data-w="${w.id}"><span class="world__emoji">${w.emoji}</span><b class="world__name">${w.name}</b><span class="world__go">${worldProgress(p, w.id)}</span></button>`).join('')}</div>
        <button class="btn btn--ghost btn--block" data-close>Annuler</button>`, { onClose: () => resolve(null) });
      m.el.querySelectorAll('[data-w]').forEach((b) => (b.onclick = () => { sfx.tap(); const v = b.dataset.w; m.close(); setTimeout(() => resolve(v), 0); }));
    });
    if (!id) return;
    const w = world(id);
    if (!(await parentGate(`Pour recommencer <b>${esc(w.name)}</b>, demande à un adulte.`))) return;
    if (!(await confirmDialog(`Remettre à zéro les étoiles de <b>${esc(w.name)}</b> ?<br><small>Les pièces, les objets, les amis et les badges sont gardés.</small>`, 'Recommencer', 'Annuler'))) return;
    w.levels.forEach((l) => delete p.levels[l.id]);
    store.save();
    renderOptions(p);
  };
  root.querySelector('[data-reset-all]').onclick = async () => {
    sfx.tap();
    if (!(await parentGate('Pour tout effacer, demande à un adulte.'))) return;
    if (!(await confirmDialog(`Effacer toute la progression de <b>${esc(p.name)}</b> ?<br><small>Étoiles, pièces, garde-robe, amis et badges. Le prénom et l'animal sont gardés.</small>`, 'Tout effacer', 'Annuler'))) return;
    store.resetProgress(p);
    nav('#/accueil');
  };
}

// ---------- Démarrage ----------

addEventListener('hashchange', route);
route();

// Empêche le « tirer pour rafraîchir » du navigateur (Firefox ignore la règle CSS overscroll-behavior) :
// en haut de la page, un doigt qui glisse vers le bas en appuyant sur un bouton rechargeait le jeu.
// Un glissement surtout horizontal (les onglets de la garde-robe) reste permis.
let touchY = 0, touchX = 0;
addEventListener('touchstart', (e) => { touchY = e.touches[0].clientY; touchX = e.touches[0].clientX; }, { passive: true });
addEventListener('touchmove', (e) => {
  const dy = e.touches[0].clientY - touchY, dx = e.touches[0].clientX - touchX;
  const down = dy > 0 && dy >= Math.abs(dx);
  if (down && (document.scrollingElement?.scrollTop || 0) <= 0 && e.cancelable) e.preventDefault();
}, { passive: false });

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
