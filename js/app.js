// La Forêt de Bambou — point d'entrée, navigation et écrans principaux.
import * as store from './store.js';
import { sfx } from './sound.js';
import { mahanaSVG, ACCESSORIES, FURS } from './mahana.js';
import { LEVELS } from './heure/levels.js';
import { renderLesson, renderGame } from './heure/game.js';
import { BADGES, checkBadges } from './badges.js';
import { esc, coinsHTML, starsHTML, confirmDialog, showBadges } from './ui.js';
import { confetti } from './confetti.js';

const root = document.getElementById('app');
const AVATARS = ['🐼', '🦊', '🐰', '🐨', '🦉', '🐢', '🦔', '🐸', '🦋', '🐿️', '🐱', '🦄'];

// Les « mondes » de la forêt : un par matière. Seul « L'heure » est ouvert pour l'instant.
const WORLDS = [
  { id: 'heure', emoji: '🕐', name: 'La Clairière du Temps', topic: "Lire l'heure", color: '#7cc576', open: true },
  { id: 'tables', emoji: '🍄', name: 'Le Bois des Multiplications', topic: 'Tables de multiplication', color: '#ffb74d' },
  { id: 'monnaie', emoji: '🌰', name: 'Le Marché des Écureuils', topic: 'La monnaie', color: '#a1887f' },
  { id: 'conjugaison', emoji: '🦋', name: 'Le Jardin des Verbes', topic: 'Conjugaison', color: '#ba68c8' },
  { id: 'mesures', emoji: '🌊', name: 'La Rivière des Mesures', topic: 'Longueurs, masses, contenances', color: '#4fc3f7' },
];

export function nav(hash) {
  if (location.hash === hash) route(); else location.hash = hash;
}

function route() {
  const hash = location.hash || '#/';
  const p = store.current();
  const [, page, arg] = hash.split('/');
  window.scrollTo(0, 0);
  document.querySelectorAll('.modal').forEach((m) => m.remove()); // ferme les fenêtres restées ouvertes

  if (page === 'nouveau') return renderNewProfile();
  if (!p || page === 'profils' || page === '' || page === undefined) {
    if (!store.getState().profiles.length) return renderNewProfile(true);
    if (!p || page === 'profils') return renderProfiles();
  }
  switch (page) {
    case 'monde': return renderMap(p);
    case 'lecon': {
      const level = LEVELS.find((l) => l.id === arg);
      return level && !level.soon ? renderLesson(root, level, p, nav) : nav('#/monde/heure');
    }
    case 'jeu': {
      const level = LEVELS.find((l) => l.id === arg);
      return level && !level.soon ? renderGame(root, level, p, nav) : nav('#/monde/heure');
    }
    case 'garde-robe': return renderShop(p);
    case 'badges': return renderBadges(p);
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
          <span class="profile__meta">⭐ ${store.totalStars(p)} · 🪙 ${p.coins}</span>
        </button>`).join('')}
      <button class="profile profile--add" data-add><span class="profile__avatar">➕</span><span class="profile__name">Ajouter</span></button>
    </div>
    <button class="link-btn" data-manage>⚙️ Gérer les profils</button>
  </div>`;
  root.querySelectorAll('[data-id]').forEach((b) => (b.onclick = () => { sfx.tap(); store.selectProfile(b.dataset.id); nav('#/accueil'); }));
  root.querySelector('[data-add]').onclick = () => { sfx.tap(); nav('#/nouveau'); };
  root.querySelector('[data-manage]').onclick = async () => {
    sfx.tap();
    root.classList.toggle('is-managing');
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

function renderNewProfile(first = false) {
  let avatar = AVATARS[0];
  root.innerHTML = `
  <div class="screen newprofile">
    ${first ? '' : '<header class="topbar"><button class="icon-btn" data-back aria-label="Retour">←</button><h1 class="topbar__title">Nouveau profil</h1><span></span></header>'}
    <div class="talk">
      ${mahanaSVG({ mood: 'cheer', size: 96 })}
      <div class="bubble">${first ? 'Bienvenue dans ma forêt ! Je suis <b>Mahana</b> 🐼' : 'Un nouvel ami !'}<br>Comment tu t'appelles ?</div>
    </div>
    <form class="card form" data-form>
      <label class="form__label" for="name">Ton prénom</label>
      <input id="name" class="input" maxlength="20" autocomplete="off" autocapitalize="words" required placeholder="Ton prénom">
      <span class="form__label">Choisis ton animal</span>
      <div class="avatar-grid">${AVATARS.map((a, i) => `<button type="button" class="avatar ${i === 0 ? 'is-on' : ''}" data-a="${a}">${a}</button>`).join('')}</div>
      <button class="btn btn--big btn--block" type="submit">C'est moi ! ✨</button>
    </form>
  </div>`;
  root.querySelector('[data-back]')?.addEventListener('click', () => { sfx.tap(); nav('#/profils'); });
  root.querySelectorAll('[data-a]').forEach((b) => (b.onclick = () => {
    sfx.tap();
    avatar = b.dataset.a;
    root.querySelectorAll('[data-a]').forEach((x) => x.classList.toggle('is-on', x === b));
  }));
  root.querySelector('[data-form]').onsubmit = (e) => {
    e.preventDefault();
    const name = root.querySelector('#name').value.trim();
    if (!name) return;
    store.newProfile(name, avatar);
    sfx.win();
    confetti({ count: 80 });
    nav('#/accueil');
  };
}

// ---------- Accueil : les mondes ----------

function header(p) {
  return `
  <header class="topbar topbar--home">
    <button class="me" data-me aria-label="Changer de profil"><span class="me__avatar">${p.avatar}</span><span class="me__name">${esc(p.name)}</span></button>
    <span class="me__stats">⭐ <b>${store.totalStars(p)}</b></span>
    ${coinsHTML(p.coins)}
    <button class="icon-btn" data-mute aria-label="Son">${store.isMuted() ? '🔇' : '🔊'}</button>
  </header>`;
}

function bindHeader(p) {
  root.querySelector('[data-me]').onclick = () => { sfx.tap(); nav('#/profils'); };
  root.querySelector('[data-mute]').onclick = (e) => {
    store.setMuted(!store.isMuted());
    e.currentTarget.textContent = store.isMuted() ? '🔇' : '🔊';
    sfx.tap();
  };
}

function renderHome(p) {
  const hour = new Date().getHours();
  const hello = hour < 12 ? 'Bonjour' : hour < 18 ? 'Coucou' : 'Bonsoir';
  root.innerHTML = `
  <div class="screen home">
    ${header(p)}
    <div class="talk">
      ${mahanaSVG({ mood: 'happy', accessory: p.wearing, fur: p.fur, size: 100 })}
      <div class="bubble">${hello} <b>${esc(p.name)}</b> ! 🌿<br>Où allons-nous aujourd'hui ?</div>
    </div>
    <div class="worlds">
      ${WORLDS.map((w) => `
        <button class="world ${w.open ? '' : 'is-soon'}" style="--c:${w.color}" ${w.open ? `data-world="${w.id}"` : 'disabled'}>
          <span class="world__emoji">${w.emoji}</span>
          <span class="world__txt"><b>${w.name}</b><small>${w.topic}</small></span>
          ${w.open ? `<span class="world__go">${worldProgress(p, w.id)}</span>` : '<span class="world__soon">Bientôt 🔒</span>'}
        </button>`).join('')}
    </div>
    <nav class="tabbar">
      <button data-go="#/garde-robe"><span>🎀</span>Garde-robe</button>
      <button data-go="#/badges"><span>🏆</span>Badges</button>
    </nav>
  </div>`;
  bindHeader(p);
  root.querySelectorAll('[data-world]').forEach((b) => (b.onclick = () => { sfx.tap(); nav(`#/monde/${b.dataset.world}`); }));
  root.querySelectorAll('[data-go]').forEach((b) => (b.onclick = () => { sfx.tap(); nav(b.dataset.go); }));
}

function worldProgress(p, id) {
  const lv = LEVELS.filter((l) => !l.soon);
  const s = lv.reduce((n, l) => n + store.levelStars(p, l.id), 0);
  return `⭐ ${s}/${lv.length * 3}`;
}

// ---------- Carte du Sentier de l'Heure ----------

function isUnlocked(p, i) {
  if (i === 0) return true;
  return store.levelStars(p, LEVELS[i - 1].id) > 0;
}

function renderMap(p) {
  const currentIdx = LEVELS.findIndex((l, i) => !l.soon && isUnlocked(p, i) && !store.levelStars(p, l.id));
  const ROW = 118;
  const pts = LEVELS.map((_, i) => ({ x: [50, 75, 50, 25][i % 4], y: 110 + i * ROW }));
  const height = 60 + LEVELS.length * ROW;
  const path = pts.map((pt, i) => (i === 0 ? `M ${pt.x} ${pt.y}` : `C ${pts[i - 1].x} ${pts[i - 1].y + ROW / 2}, ${pt.x} ${pt.y - ROW / 2}, ${pt.x} ${pt.y}`)).join(' ');

  root.innerHTML = `
  <div class="screen map">
    <header class="topbar">
      <button class="icon-btn" data-back aria-label="Retour">←</button>
      <h1 class="topbar__title">🕐 La Clairière du Temps</h1>
      ${coinsHTML(p.coins)}
    </header>
    <div class="trail" style="height:${height}px">
      <svg class="trail__path" viewBox="0 0 100 ${height}" preserveAspectRatio="none">
        <path d="${path}" vector-effect="non-scaling-stroke"/>
      </svg>
      ${LEVELS.map((l, i) => {
        const unlocked = !l.soon && isUnlocked(p, i);
        const st = store.levelStars(p, l.id);
        const cls = l.soon ? 'is-soon' : !unlocked ? 'is-locked' : st ? 'is-done' : 'is-current';
        const side = pts[i].x >= 50 ? 'left' : 'right';
        return `
        <div class="node-wrap" style="left:${pts[i].x}%;top:${pts[i].y}px">
          <button class="node ${cls}" ${unlocked ? `data-level="${l.id}"` : `data-locked="${l.soon ? 'soon' : 'lock'}"`} aria-label="${esc(l.title)}">
            <span class="node__emoji">${l.soon || !unlocked ? '🔒' : l.emoji}</span>
          </button>
          <div class="node__label node__label--${side}"><b>${i + 1}. ${esc(l.title)}</b>${l.soon ? '<small>Bientôt !</small>' : starsHTML(st)}</div>
          ${i === currentIdx ? `<div class="node__mahana">${mahanaSVG({ mood: 'happy', accessory: p.wearing, fur: p.fur, size: 58 })}</div>` : ''}
        </div>`;
      }).join('')}
    </div>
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

// ---------- Garde-robe de Mahana ----------

function renderShop(p, preview = {}) {
  const look = { acc: preview.acc || p.wearing, fur: preview.fur || p.fur };
  const card = (a) => {
    const owned = p.owned.includes(a.id);
    const wearing = a.kind === 'fur' ? p.fur === a.id : p.wearing === a.id;
    const icon = a.kind === 'fur'
      ? `<span class="item__swatch" style="--dark:${a.dark};--face:${a.face}"></span>`
      : `<span class="item__emoji">${a.emoji}</span>`;
    return `<button class="item ${wearing ? 'is-on' : ''} ${!owned && p.coins < a.price ? 'is-poor' : ''}" data-item="${a.id}">
      ${icon}
      <span class="item__name">${esc(a.name)}</span>
      <span class="item__price">${wearing ? 'Porté ✔' : owned ? 'Mettre' : `🪙 ${a.price}`}</span>
    </button>`;
  };
  root.innerHTML = `
  <div class="screen shop">
    <header class="topbar">
      <button class="icon-btn" data-back aria-label="Retour">←</button>
      <h1 class="topbar__title">🎀 Garde-robe</h1>
      ${coinsHTML(p.coins)}
    </header>
    <div class="shop__stage">${mahanaSVG({ mood: 'cheer', accessory: look.acc, fur: look.fur, size: 170 })}</div>
    <p class="center muted">Gagne des pièces 🪙 en jouant pour habiller Mahana !</p>
    <h2 class="section-title">🎨 Couleur du pelage</h2>
    <div class="shop__grid">${FURS.map(card).join('')}</div>
    <h2 class="section-title">🎀 Accessoires</h2>
    <div class="shop__grid">${ACCESSORIES.map(card).join('')}</div>
  </div>`;
  root.querySelector('[data-back]').onclick = () => { sfx.tap(); nav('#/accueil'); };
  root.querySelectorAll('[data-item]').forEach((b) => (b.onclick = async () => {
    const a = [...FURS, ...ACCESSORIES].find((x) => x.id === b.dataset.item);
    const wear = () => { if (a.kind === 'fur') p.fur = a.id; else p.wearing = a.id; };
    const prev = a.kind === 'fur' ? { fur: a.id } : { acc: a.id };
    const y = scrollY;
    const redraw = (pv) => { renderShop(p, pv); scrollTo(0, y); };
    if (p.owned.includes(a.id)) {
      sfx.tap(); wear(); store.save(); return redraw();
    }
    if (p.coins < a.price) {
      sfx.oops();
      redraw(prev); // aperçu
      await confirmDialog(`Il te faut encore <b>${a.price - p.coins} 🪙</b> pour ${esc(a.name.toLowerCase())}.<br>Joue encore un peu, tu vas y arriver ! 💪`, 'D\'accord', 'Retour');
      return redraw();
    }
    redraw(prev);
    if (await confirmDialog(`Offrir <b>${esc(a.name.toLowerCase())}</b> à Mahana pour <b>${a.price} 🪙</b> ?`, 'Oui ! 🎁', 'Non')) {
      p.coins -= a.price; p.owned.push(a.id); wear();
      const fresh = checkBadges(p);
      store.save(); sfx.win(); confetti({ count: 90 });
      redraw();
      showBadges(fresh);
    } else redraw();
  }));
}

// ---------- Badges ----------

function renderBadges(p) {
  root.innerHTML = `
  <div class="screen badges">
    <header class="topbar">
      <button class="icon-btn" data-back aria-label="Retour">←</button>
      <h1 class="topbar__title">🏆 Mes badges</h1>
      <span class="me__stats">${p.badges.length}/${BADGES.length}</span>
    </header>
    <div class="badge-grid">
      ${BADGES.map((b) => {
        const has = p.badges.includes(b.id);
        return `<div class="badge ${has ? 'is-on' : ''}">
          <span class="badge__emoji">${has ? b.emoji : '❔'}</span>
          <b>${esc(b.name)}</b><small>${esc(b.desc)}</small></div>`;
      }).join('')}
    </div>
  </div>`;
  root.querySelector('[data-back]').onclick = () => { sfx.tap(); nav('#/accueil'); };
}

// ---------- Démarrage ----------

addEventListener('hashchange', route);
route();

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
