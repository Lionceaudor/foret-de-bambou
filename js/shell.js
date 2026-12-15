// Cadre commun à tous les jeux : barre du haut, Mahana, consigne, pièces, feuille de résultat, fin de manche.
import { mahanaSVG, look } from './mahana.js';
import { sfx } from './sound.js';
import { confetti } from './confetti.js';
import { save, markDay } from './store.js';
import { checkBadges } from './badges.js';
import { coinsHTML, showBadges, showAmis, confirmDialog } from './ui.js';
import { checkAmis } from './amis.js';
import { sayFr } from './anglais/voice.js';

export const PRAISE = ['Bravo !', 'Génial !', 'Super !', 'Bien joué !', 'Excellent !', 'Parfait !', 'Waouh, bravo !', 'Mahana fait la fête !'];
export const GO = ['À toi de jouer ! 🎋', 'Tu vas y arriver !', 'Prends ton temps 🌿', 'Je crois en toi !', 'On y va ensemble ?'];
export const AGAIN = ['Presque !', 'Tu y es presque !', 'Pas de souci, on réessaie !', 'Courage, tu vas trouver !'];
export const pick = (a) => a[Math.floor(Math.random() * a.length)];
// Espace insécable avant ! ? : pour éviter qu'ils partent seuls à la ligne
export const nb = (html) => html.replace(/ ([!?:;»])/g, '&nbsp;$1').replace(/« /g, '«&nbsp;');

export function gameShell(root, level, p, nav, replay) {
  // Un niveau déjà réussi avec 3 étoiles rapporte moitié moins de pièces : on avance plutôt que de rejouer le plus facile
  const mastered = (p.levels[level.id]?.stars || 0) >= 3;
  const pay = (n) => (mastered ? Math.ceil(n / 2) : n);
  root.innerHTML = `
  <div class="screen game">
    <header class="topbar">
      <button class="icon-btn" data-quit aria-label="Arrêter">✕</button>
      <div class="progress"><div class="progress__bar"></div></div>
      <span data-coins>${coinsHTML(p.coins)}</span>
    </header>
    <div class="talk talk--game">
      <div data-mahana>${mahanaSVG({ mood: 'happy', ...look(p), size: 76 })}</div>
      <div class="bubble" data-bubble></div>
    </div>
    <div class="goal" data-goal></div>
    <div class="game__stage" data-stage></div>
    <div class="game__answers" data-answers></div>
    <div class="sheet" data-sheet></div>
  </div>`;

  const $ = (s) => root.querySelector(s);
  const shell = {
    $,
    earned: 0,
    t0: Date.now(),
    setMood(mood) { $('[data-mahana]').innerHTML = mahanaSVG({ mood, ...look(p), size: 76 }); },
    say(html) { const b = $('[data-bubble]'); b.innerHTML = nb(html); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); },
    goal(html) { $('[data-goal]').innerHTML = `<span class="goal__icon">🎯</span><span>${nb(html)}</span>`; },
    progress(f) { $('.progress__bar').style.width = `${Math.min(1, f) * 100}%`; },
    addCoins(n) {
      n = pay(n);
      p.coins += n; shell.earned += n; save();
      const c = $('[data-coins]');
      c.innerHTML = coinsHTML(p.coins);
      c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump');
      setTimeout(sfx.coin, 250);
    },
    burst(el, count = 35) {
      const r = el?.getBoundingClientRect();
      confetti({ count, spread: 0.6, x: r ? r.left + r.width / 2 : innerWidth / 2, y: r ? r.top : innerHeight / 2 });
    },
    sheet(kind, html, buttons) {
      const s = $('[data-sheet]');
      s.className = `sheet sheet--${kind} is-open`;
      s.innerHTML = `<div class="sheet__msg">${html}</div><div class="sheet__btns">${buttons.map((b, i) => `<button class="btn ${b.ghost ? 'btn--ghost' : ''}" data-b="${i}">${b.label}</button>`).join('')}</div>`;
      buttons.forEach((b, i) => { s.querySelector(`[data-b="${i}"]`).onclick = () => { sfx.tap(); b.fn(); }; });
    },
    closeSheet() { $('[data-sheet]').className = 'sheet'; },
    // seuils : nombre d'erreurs maximum pour 3 étoiles, puis pour 2 étoiles
    finish(errors, [three, two] = [1, 4]) {
      const stars = errors <= three ? 3 : errors <= two ? 2 : 1;
      const prev = p.levels[level.id] || { stars: 0, plays: 0 };
      p.levels[level.id] = { stars: Math.max(prev.stars, stars), plays: prev.plays + 1 };
      p.stats.rounds++;
      if (errors === 0) p.stats.perfect++;
      p.stats.seconds += Math.round((Date.now() - shell.t0) / 1000);
      const bonus = pay(stars * 5);
      p.coins += bonus;
      markDay(p);
      const fresh = checkBadges(p);
      const amis = checkAmis(p);
      save();
      renderEnd(root, level, p, nav, replay, { stars, earned: shell.earned + bonus, bonus, fresh, amis, mastered, improved: stars > prev.stars && prev.plays > 0 });
    },
  };

  $('[data-quit]').onclick = async () => {
    sfx.tap();
    if (await confirmDialog('Tu veux faire une pause ?<br><small>Tes pièces sont gardées 🪙</small>', 'Oui, pause', 'Non, je continue')) nav(`#/monde/${level.world}`);
  };
  return shell;
}

function renderEnd(root, level, p, nav, replay, { stars, earned, bonus, fresh, amis, mastered, improved }) {
  const msg = stars === 3 ? 'Incroyable ! Tu maîtrises ! 🏆'
    : stars === 2 ? 'Super travail ! Encore un petit effort pour la 3ᵉ étoile !'
    : 'Bravo d\'avoir persévéré jusqu\'au bout ! Chaque essai t\'aide à progresser 🌱';
  const nextLevel = level.next; // niveau suivant du même chapitre (posé par worlds.js)
  root.innerHTML = `
  <div class="screen end">
    <div class="end__mahana">${mahanaSVG({ mood: 'cheer', ...look(p), size: 150 })}</div>
    <h1 class="end__title">Niveau terminé !</h1>
    <div class="end__stars">${[0, 1, 2].map((i) => `<span class="star star--big" data-s="${i}">★</span>`).join('')}</div>
    <p class="end__msg">${nb(msg)}</p>
    ${improved ? '<p class="chip chip--gold">Nouveau record ! 🎉</p>' : ''}
    <div class="end__coins">🪙 +${earned} pièces <small>(dont ${bonus} de bonus étoiles)</small>
      ${mastered ? '<small>Niveau déjà réussi à 3 ⭐ : moitié des pièces.<br>Essaie un nouveau niveau pour en gagner plus !</small>' : ''}</div>
    <div class="end__btns">
      ${nextLevel ? `<button class="btn btn--big btn--block" data-next>Niveau suivant ➜</button>` : ''}
      <button class="btn btn--ghost btn--block" data-again>Rejouer 🔁</button>
      <button class="btn btn--ghost btn--block" data-map>Retour au sentier 🗺️</button>
    </div>
  </div>`;
  sfx.win();
  confetti({ count: 120 });
  if (level.fr) sayFr(`Niveau terminé ! ${msg}`); // CP : l'enfant ne lit pas encore tout seul
  root.querySelectorAll('[data-s]').forEach((el, i) => {
    if (i < stars) setTimeout(() => { el.classList.add('is-on'); sfx.star(i); }, 500 + i * 450);
  });
  setTimeout(() => showBadges(fresh).then(() => showAmis(amis)), 600 + stars * 450);
  root.querySelector('[data-next]')?.addEventListener('click', () => { sfx.tap(); nav(`#/lecon/${nextLevel.id}`); });
  root.querySelector('[data-again]').onclick = () => { sfx.tap(); replay(); };
  root.querySelector('[data-map]').onclick = () => { sfx.tap(); nav(`#/monde/${level.world}`); };
}
