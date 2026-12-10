// Petits composants d'interface partagés.
import { sfx } from './sound.js';
import { save } from './store.js';
import { confetti } from './confetti.js';
import { amiSVG } from './amis.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function modal(html, { onClose, cls = '' } = {}) {
  const el = document.createElement('div');
  el.className = 'modal';
  el.innerHTML = `<div class="modal__box ${cls}" role="dialog" aria-modal="true">${html}</div>`;
  const close = () => { el.classList.add('is-out'); setTimeout(() => el.remove(), 200); onClose?.(); };
  el.addEventListener('click', (e) => {
    if (e.target === el || e.target.closest('[data-close]')) { sfx.tap(); close(); }
  });
  document.body.append(el);
  return { el, close };
}

export function confirmDialog(text, yes = 'Oui', no = 'Non') {
  return new Promise((resolve) => {
    let answered = false;
    const m = modal(`<p class="modal__text">${text}</p>
      <div class="row"><button class="btn btn--ghost" data-no>${no}</button><button class="btn" data-yes>${yes}</button></div>`,
      { onClose: () => { if (!answered) resolve(false); } });
    m.el.querySelector('[data-yes]').onclick = () => { answered = true; resolve(true); m.close(); };
    m.el.querySelector('[data-no]').onclick = () => { answered = true; resolve(false); m.close(); };
  });
}

// Vidéo de Maître Lucas : lecteur YouTube officiel, domaine « nocookie »
export function openVideo(video, profile) {
  const src = `https://www.youtube-nocookie.com/embed/${video.id}?rel=0&modestbranding=1&playsinline=1&autoplay=1`;
  modal(`<div class="video">
      <div class="video__head"><span>📺 Maître Lucas — ${esc(video.title)}</span><button class="icon-btn" data-close aria-label="Fermer">✕</button></div>
      <div class="video__frame"><iframe src="${src}" title="${esc(video.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>
      <button class="btn btn--block" data-close>J'ai compris ! 👍</button>
    </div>`, { cls: 'modal__box--video' });
  if (profile) { profile.stats.videos++; save(); }
}

export function videoCard(video) {
  return `<button class="video-card" data-video="${video.id}">
      <img src="https://i.ytimg.com/vi/${video.id}/hqdefault.jpg" alt="" loading="lazy">
      <span class="video-card__play">▶</span>
      <span class="video-card__label">📺 Avec Maître Lucas<br><b>${esc(video.title)}</b></span>
    </button>`;
}

export function showBadges(badges) {
  if (!badges.length) return Promise.resolve();
  return new Promise((resolve) => {
    const b = badges[0];
    sfx.badge();
    confetti({ count: 60 });
    modal(`<div class="badge-pop">
        <div class="badge-pop__title">Nouveau badge !</div>
        <div class="badge-pop__emoji">${b.emoji}</div>
        <div class="badge-pop__name">${esc(b.name)}</div>
        <p>${esc(b.desc)}</p>
        <button class="btn btn--block" data-close>Super !</button>
      </div>`, { onClose: () => showBadges(badges.slice(1)).then(resolve) });
  });
}

// Un nouvel ami rejoint Mahana
export function showAmis(amis) {
  if (!amis.length) return Promise.resolve();
  return new Promise((resolve) => {
    const a = amis[0];
    sfx.badge();
    confetti({ count: 90 });
    modal(`<div class="badge-pop">
        <div class="badge-pop__title">Un nouvel ami !</div>
        <div class="badge-pop__ami">${amiSVG(a, 150)}</div>
        <div class="badge-pop__name">${esc(a.name)}, ${esc(a.animal)}</div>
        <p>${esc(a.name)} veut jouer avec Mahana !<br><small>${esc(a.fact)}</small></p>
        <button class="btn btn--block" data-close>Bienvenue ${esc(a.name)} ! 🐾</button>
      </div>`, { onClose: () => showAmis(amis.slice(1)).then(resolve) });
  });
}

// Code parent : un calcul trop difficile pour un enfant de CE2, tapé sur un pavé de chiffres.
// Renvoie true si le parent a donné la bonne réponse.
export function parentGate(why) {
  return new Promise((resolve) => {
    let a, b, typed = '', ok = false;
    const m = modal(`<div class="gate">
        <div class="gate__title">🔒 Code parent</div>
        <p class="gate__why">${why}</p>
        <div class="gate__q" data-q></div>
        <div class="gate__screen" data-screen></div>
        <div class="gate__pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, 'OK'].map((k) => `<button class="gate__key ${k === 'OK' ? 'is-ok' : ''}" data-k="${k}">${k}</button>`).join('')}</div>
        <button class="btn btn--ghost btn--block" data-close>Annuler</button>
      </div>`, { onClose: () => resolve(ok) });
    const q = m.el.querySelector('[data-q]'), screen = m.el.querySelector('[data-screen]');
    const ask = () => {
      a = 12 + Math.floor(Math.random() * 18); b = 12 + Math.floor(Math.random() * 8); typed = '';
      q.innerHTML = `Combien font <b>${a} × ${b}</b> ?`; screen.textContent = '';
    };
    ask();
    m.el.querySelectorAll('[data-k]').forEach((btn) => (btn.onclick = () => {
      const k = btn.dataset.k;
      sfx.tap();
      if (k === '⌫') typed = typed.slice(0, -1);
      else if (k === 'OK') {
        if (Number(typed) === a * b) { ok = true; m.close(); return; }
        sfx.oops();
        screen.classList.remove('shake'); void screen.offsetWidth; screen.classList.add('shake');
        setTimeout(ask, 500);
        return;
      } else if (typed.length < 4) typed += k;
      screen.textContent = typed;
    }));
  });
}

export function coinsHTML(n) {
  return `<span class="coins" aria-label="${n} pièces">🪙 <b>${n}</b></span>`;
}

export function starsHTML(n, max = 3) {
  return `<span class="stars">${Array.from({ length: max }, (_, i) => `<span class="star ${i < n ? 'is-on' : ''}">★</span>`).join('')}</span>`;
}
