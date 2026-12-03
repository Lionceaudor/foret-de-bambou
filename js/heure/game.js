// Écrans « leçon », « jeu » et « fin de manche » du Sentier de l'Heure.
import { createClock, digitalHTML } from './clock.js';
import { LEVELS, makeRound, hintFor, solutionText, shuffle } from './levels.js';
import { mahanaSVG } from '../mahana.js';
import { sfx } from '../sound.js';
import { confetti } from '../confetti.js';
import { save } from '../store.js';
import { checkBadges } from '../badges.js';
import { esc, openVideo, videoCard, coinsHTML, starsHTML, showBadges, confirmDialog } from '../ui.js';

const PRAISE = ['Bravo !', 'Génial !', 'Super !', 'Bien joué !', 'Excellent !', 'Parfait !', 'Waouh, bravo !', 'Mahana fait la fête !'];
const GO = ['À toi de jouer ! 🎋', 'Tu vas y arriver !', 'Prends ton temps 🌿', 'Je crois en toi !', 'On y va ensemble ?'];
const AGAIN = ['Presque !', 'Tu y es presque !', 'Pas de souci, on réessaie !', 'Courage, tu vas trouver !'];
const pick = (a) => a[Math.floor(Math.random() * a.length)];
// Espace insécable avant ! ? : pour éviter qu'ils partent seuls à la ligne
const nb = (html) => html.replace(/ ([!?:;»])/g, '&nbsp;$1').replace(/« /g, '«&nbsp;');

// ---------------- Leçon ----------------

export function renderLesson(root, level, p, nav) {
  root.innerHTML = `
  <div class="screen lesson">
    <header class="topbar">
      <button class="icon-btn" data-back aria-label="Retour">←</button>
      <h1 class="topbar__title">${level.emoji} ${esc(level.title)}</h1>
      ${coinsHTML(p.coins)}
    </header>
    <div class="talk">
      ${mahanaSVG({ mood: 'happy', accessory: p.wearing, size: 84 })}
      <div class="bubble">Aujourd'hui, on apprend : <b>${esc(level.subtitle)}</b> !</div>
    </div>
    <div class="lesson__cards"></div>
    <h2 class="section-title">Revoir la leçon en vidéo</h2>
    ${videoCard(level.video)}
    <div class="sticky-cta"><button class="btn btn--big btn--block" data-play>C'est parti ! 🎮</button></div>
  </div>`;

  const cards = root.querySelector('.lesson__cards');
  level.lesson.forEach((b) => {
    const card = document.createElement('div');
    card.className = b.tip ? 'card card--tip' : 'card';
    if (b.tip) card.innerHTML = `<span class="card__icon">💡</span><p>${esc(b.tip)}</p>`;
    else card.innerHTML = `<p>${b.text}</p>`;
    if (b.clock || b.digital) {
      const vis = document.createElement('div');
      vis.className = 'card__visual';
      if (b.clock) vis.append(createClock({ h: b.clock.h, m: b.clock.m, minuteLabels: b.clock.minuteLabels }).el);
      if (b.digital) vis.insertAdjacentHTML('beforeend', digitalHTML(b.digital.h, b.digital.m));
      card.append(vis);
    }
    cards.append(card);
  });

  root.querySelector('[data-back]').onclick = () => { sfx.tap(); nav('#/monde/heure'); };
  root.querySelector('[data-video]').onclick = () => { sfx.tap(); openVideo(level.video, p); };
  root.querySelector('[data-play]').onclick = () => { sfx.tap(); nav(`#/jeu/${level.id}`); };
}

// ---------------- Jeu ----------------

export function renderGame(root, level, p, nav) {
  const queue = makeRound(level);
  const total = queue.length;
  let done = 0, errors = 0, earned = 0, requeued = 0;
  const t0 = Date.now();

  root.innerHTML = `
  <div class="screen game">
    <header class="topbar">
      <button class="icon-btn" data-quit aria-label="Arrêter">✕</button>
      <div class="progress"><div class="progress__bar"></div></div>
      <span data-coins>${coinsHTML(p.coins)}</span>
    </header>
    <div class="talk talk--game">
      <div data-mahana>${mahanaSVG({ mood: 'happy', accessory: p.wearing, size: 76 })}</div>
      <div class="bubble" data-bubble></div>
    </div>
    <div class="goal" data-goal></div>
    <div class="game__stage" data-stage></div>
    <div class="game__answers" data-answers></div>
    <div class="sheet" data-sheet></div>
  </div>`;

  const $ = (s) => root.querySelector(s);
  const setMood = (mood) => { $('[data-mahana]').innerHTML = mahanaSVG({ mood, accessory: p.wearing, size: 76 }); };
  const say = (html) => { const b = $('[data-bubble]'); b.innerHTML = nb(html); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); };
  const goal = (html) => { $('[data-goal]').innerHTML = `<span class="goal__icon">🎯</span><span>${nb(html)}</span>`; };
  const updateProgress = () => { $('.progress__bar').style.width = `${(done / total) * 100}%`; };
  const addCoins = (n) => {
    p.coins += n; earned += n; save();
    $('[data-coins]').innerHTML = coinsHTML(p.coins);
    $('[data-coins]').classList.remove('bump'); void $('[data-coins]').offsetWidth; $('[data-coins]').classList.add('bump');
    setTimeout(sfx.coin, 250);
  };

  $('[data-quit]').onclick = async () => {
    sfx.tap();
    if (await confirmDialog('Tu veux faire une pause ?<br><small>Tes pièces sont gardées 🪙</small>', 'Oui, pause', 'Non, je continue')) nav('#/monde/heure');
  };

  function next() {
    $('[data-sheet]').className = 'sheet';
    if (!queue.length) return finish();
    ask(queue.shift());
  }

  function ask(q) {
    let attempts = 0;
    setMood('happy');
    const stage = $('[data-stage]');
    const answers = $('[data-answers]');
    stage.innerHTML = '';
    answers.innerHTML = '';

    if (q.scene) {
      stage.insertAdjacentHTML('beforeend', `<div class="scene"><span class="scene__emoji">${q.scene.emoji}</span><span>${esc(q.scene.text)}<br><span class="chip">${q.scene.moment}</span></span></div>`);
    }
    const isSet = q.type === 'set';
    // Pour « placer les aiguilles », on part d'une heure différente, aiguilles bien séparées
    let start = { h: q.h, m: q.m };
    if (isSet) {
      do { start = { h: 1 + Math.floor(Math.random() * 12), m: Math.floor(Math.random() * 12) * 5 }; }
      while ((start.h === q.h && start.m === q.m) || Math.min(Math.abs((start.h % 12) * 5 - start.m), 60 - Math.abs((start.h % 12) * 5 - start.m)) < 10 || start.m === q.m);
    }
    stage.dataset.target = `${q.h}:${q.m}`;
    const clock = createClock({
      h: start.h, m: start.m,
      interactive: isSet, step: level.step, minuteLabels: !!level.minuteLabels,
    });
    stage.append(clock.el);

    if (isSet) {
      goal(q.scene ? `Mahana fait ça à <b class="goal__time">${esc(q.prompt)}</b> : place les aiguilles !` : `Place les aiguilles sur <b class="goal__time">${esc(q.prompt)}</b>`);
      say(pick(GO));
      answers.innerHTML = `<p class="hint-line">Fais tourner les aiguilles avec ton doigt 👆</p><button class="btn btn--big btn--block" data-check>Valider ✔</button>`;
      $('[data-check]').onclick = () => {
        const a = clock.get();
        if (a.h === q.h && a.m === q.m) return success(q, attempts, () => clock.lock());
        attempts++;
        fail(q, attempts, a, clock, () => { clock.set(q.h, q.m); clock.lock(); $('[data-check]').disabled = true; });
      };
    } else {
      goal(q.scene ? `C'est <b>${q.scene.moment}</b>. Quelle heure est-il ?` : 'Quelle heure est-il ?');
      say(pick(GO));
      answers.innerHTML = `<div class="options">${shuffle(q.options).map((o, i) => `<button class="option" data-i="${i}">${esc(o.text)}</button>`).join('')}</div>`;
      const opts = [...answers.querySelectorAll('.option')];
      const shuffled = opts.map((b) => q.options.find((o) => o.text === b.textContent));
      opts.forEach((btn, i) => {
        btn.onclick = () => {
          const o = shuffled[i];
          if (o.correct) {
            btn.classList.add('is-good');
            opts.forEach((b) => (b.disabled = true));
            return success(q, attempts, null, btn);
          }
          attempts++;
          btn.classList.add('is-bad'); btn.disabled = true;
          fail(q, attempts, o, clock, () => {
            opts.forEach((b, j) => { b.disabled = true; if (shuffled[j].correct) b.classList.add('is-good'); });
          });
        };
      });
    }
  }

  function success(q, attempts, after, fromEl) {
    after?.();
    done++; updateProgress();
    p.stats.correct++;
    if (attempts > 0) p.stats.recovered++;
    sfx.good();
    setMood('cheer');
    const r = fromEl?.getBoundingClientRect();
    confetti({ count: 35, spread: 0.6, x: r ? r.left + r.width / 2 : innerWidth / 2, y: r ? r.top : innerHeight / 2 });
    addCoins(attempts === 0 ? 2 : 1);
    say(`<b>${pick(PRAISE)}</b> ${attempts > 0 ? 'Tu as trouvé, bravo d\'avoir persévéré ! 💪' : ''}`);
    sheet('good', `<span>+${attempts === 0 ? 2 : 1} 🪙</span>`, [{ label: !queue.length ? 'Voir mes étoiles ⭐' : 'Continuer ➜', fn: next }]);
  }

  function fail(q, attempts, answer, clock, reveal) {
    errors++;
    p.stats.wrong++; save();
    sfx.oops();
    setMood('cheerup');
    if (attempts < 2) {
      const h = hintFor(level, q, answer);
      clock.highlight(h.hand);
      say(`<b>${pick(AGAIN)}</b><br>${h.text}`);
      return;
    }
    reveal();
    clock.highlight(null);
    setMood('happy');
    say(`Ce n'est pas grave, on apprend en se trompant ! 🌱<br>${solutionText(q)}`);
    if (requeued < 2) { queue.push(q); requeued++; }
    else { done++; updateProgress(); }
    sheet('reveal', '<span>On la retient ensemble !</span>', [
      { label: '📺 Revoir avec Maître Lucas', ghost: true, fn: () => openVideo(level.video, p) },
      { label: 'Continuer ➜', fn: next },
    ]);
  }

  function sheet(kind, html, buttons) {
    const s = $('[data-sheet]');
    s.className = `sheet sheet--${kind} is-open`;
    s.innerHTML = `<div class="sheet__msg">${html}</div><div class="sheet__btns">${buttons.map((b, i) => `<button class="btn ${b.ghost ? 'btn--ghost' : ''}" data-b="${i}">${b.label}</button>`).join('')}</div>`;
    buttons.forEach((b, i) => { s.querySelector(`[data-b="${i}"]`).onclick = () => { sfx.tap(); b.fn(); }; });
  }

  function finish() {
    const stars = errors <= 1 ? 3 : errors <= 4 ? 2 : 1;
    const prev = p.levels[level.id] || { stars: 0, plays: 0 };
    p.levels[level.id] = { stars: Math.max(prev.stars, stars), plays: prev.plays + 1 };
    p.stats.rounds++;
    if (errors === 0) p.stats.perfect++;
    p.stats.seconds += Math.round((Date.now() - t0) / 1000);
    const bonus = stars * 5;
    p.coins += bonus;
    const fresh = checkBadges(p);
    save();
    renderEnd(root, level, p, nav, { stars, earned: earned + bonus, bonus, fresh, improved: stars > prev.stars && prev.plays > 0 });
  }

  updateProgress();
  next();
}

// ---------------- Fin de manche ----------------

function renderEnd(root, level, p, nav, { stars, earned, bonus, fresh, improved }) {
  const msg = stars === 3 ? 'Incroyable ! Tu maîtrises ! 🏆'
    : stars === 2 ? 'Super travail ! Encore un petit effort pour la 3ᵉ étoile !'
    : 'Bravo d\'avoir persévéré jusqu\'au bout ! Chaque essai t\'aide à progresser 🌱';
  const idx = LEVELS.findIndex((l) => l.id === level.id);
  const nextLevel = LEVELS[idx + 1];
  root.innerHTML = `
  <div class="screen end">
    <div class="end__mahana">${mahanaSVG({ mood: 'cheer', accessory: p.wearing, size: 150 })}</div>
    <h1 class="end__title">Niveau terminé !</h1>
    <div class="end__stars">${[0, 1, 2].map((i) => `<span class="star star--big" data-s="${i}">★</span>`).join('')}</div>
    <p class="end__msg">${msg}</p>
    ${improved ? '<p class="chip chip--gold">Nouveau record ! 🎉</p>' : ''}
    <div class="end__coins">🪙 +${earned} pièces <small>(dont ${bonus} de bonus étoiles)</small></div>
    <div class="end__btns">
      ${nextLevel && !nextLevel.soon ? `<button class="btn btn--big btn--block" data-next>Niveau suivant ➜</button>` : ''}
      <button class="btn btn--ghost btn--block" data-again>Rejouer 🔁</button>
      <button class="btn btn--ghost btn--block" data-map>Retour au sentier 🗺️</button>
    </div>
  </div>`;
  sfx.win();
  confetti({ count: 120 });
  const starEls = root.querySelectorAll('[data-s]');
  starEls.forEach((el, i) => {
    if (i < stars) setTimeout(() => { el.classList.add('is-on'); sfx.star(i); }, 500 + i * 450);
  });
  setTimeout(() => showBadges(fresh), 600 + stars * 450);
  root.querySelector('[data-next]')?.addEventListener('click', () => { sfx.tap(); nav(`#/lecon/${nextLevel.id}`); });
  root.querySelector('[data-again]').onclick = () => { sfx.tap(); renderGame(root, level, p, nav); };
  root.querySelector('[data-map]').onclick = () => { sfx.tap(); nav('#/monde/heure'); };
}

