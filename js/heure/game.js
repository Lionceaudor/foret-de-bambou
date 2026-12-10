// Écrans « leçon » et « jeu » du Sentier de l'Heure.
import { createClock, digitalHTML } from './clock.js';
import { makeRound, hintFor, solutionText, shuffle } from './levels.js';
import { gameShell, PRAISE, GO, AGAIN, pick } from '../shell.js';
import { renderMemory } from './memory.js';
import { renderOrder } from './order.js';
import { fmtDur } from './durees.js';
import { mahanaSVG } from '../mahana.js';
import { sfx } from '../sound.js';
import { save } from '../store.js';
import { esc, openVideo, videoCard, coinsHTML } from '../ui.js';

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
      ${mahanaSVG({ mood: 'happy', accessory: p.wearing, fur: p.fur, size: 84 })}
      <div class="bubble">Aujourd'hui, on apprend : <b>${esc(level.subtitle)}</b> !</div>
    </div>
    <div class="lesson__cards"></div>
    ${level.video ? `<h2 class="section-title">Revoir la leçon en vidéo</h2>${videoCard(level.video)}` : ''}
    <div class="sticky-cta"><button class="btn btn--big btn--block" data-play>C'est parti ! 🎮</button></div>
  </div>`;

  const cards = root.querySelector('.lesson__cards');
  level.lesson.forEach((b) => {
    const card = document.createElement('div');
    card.className = b.tip ? 'card card--tip' : 'card';
    if (b.tip) card.innerHTML = `<span class="card__icon">💡</span><p>${esc(b.tip)}</p>`;
    else card.innerHTML = `<p>${b.text}</p>`;
    const clocks = b.clocks || (b.clock ? [b.clock] : []);
    if (clocks.length || b.digital) {
      const vis = document.createElement('div');
      vis.className = 'card__visual' + (clocks.length > 1 ? ' card__visual--two' : '');
      clocks.forEach((c) => {
        const fig = document.createElement('figure');
        fig.append(createClock({ h: c.h, m: c.m, minuteLabels: c.minuteLabels }).el);
        if (c.label) fig.insertAdjacentHTML('beforeend', `<figcaption>${c.label}</figcaption>`);
        vis.append(fig);
      });
      if (b.digital) vis.insertAdjacentHTML('beforeend', digitalHTML(b.digital.h, b.digital.m));
      card.append(vis);
    }
    cards.append(card);
  });

  root.querySelector('[data-back]').onclick = () => { sfx.tap(); nav(`#/monde/${level.world}`); };
  const vid = root.querySelector('[data-video]');
  if (vid) vid.onclick = () => { sfx.tap(); openVideo(level.video, p); };
  root.querySelector('[data-play]').onclick = () => { sfx.tap(); nav(`#/jeu/${level.id}`); };
}

// ---------------- Jeu ----------------

export function renderGame(root, level, p, nav) {
  const replay = () => renderGame(root, level, p, nav);
  if (level.game === 'memory') return renderMemory(root, level, p, nav, replay);
  if (level.game === 'order') return renderOrder(root, level, p, nav, replay);
  return renderQuiz(root, level, p, nav, replay);
}

// Questions une par une : lire l'horloge, placer les aiguilles, durées, conversions
function renderQuiz(root, level, p, nav, replay) {
  const S = gameShell(root, level, p, nav, replay);
  const { $ } = S;
  const queue = makeRound(level);
  const total = queue.length;
  let done = 0, errors = 0, requeued = 0;

  function next() {
    S.closeSheet();
    if (!queue.length) return S.finish(errors);
    ask(queue.shift());
  }

  function separated(h, m) {
    const d = Math.abs((h % 12) * 5 - m);
    return Math.min(d, 60 - d) >= 10;
  }

  function ask(q) {
    let attempts = 0;
    let over = false; // une fois la bonne réponse trouvée (ou montrée), on ne peut plus valider
    S.setMood('happy');
    const stage = $('[data-stage]');
    const answers = $('[data-answers]');
    stage.innerHTML = '';
    answers.innerHTML = '';
    stage.dataset.target = `${q.h}:${q.m}`;

    if (q.scene) {
      stage.insertAdjacentHTML('beforeend', `<div class="scene"><span class="scene__emoji">${q.scene.emoji}</span><span>${esc(q.scene.text)}<br><span class="chip">${q.scene.moment}</span></span></div>`);
    }

    const isSet = q.type === 'set';
    let clock = null;
    if (q.visual === 'none') {
      stage.insertAdjacentHTML('beforeend', `<div class="big-card">${esc(q.card)}</div>`);
    } else if (q.visual === 'two') {
      const two = document.createElement('div');
      two.className = 'two-clocks';
      const a = createClock({ h: q.h, m: q.m });
      const b = createClock({ h: q.h2, m: q.m2 });
      two.innerHTML = '<figure></figure><span class="two-clocks__arrow">➜</span><figure></figure>';
      const [f1, f2] = two.querySelectorAll('figure');
      f1.append(a.el); f1.insertAdjacentHTML('beforeend', '<figcaption>Début</figcaption>');
      f2.append(b.el); f2.insertAdjacentHTML('beforeend', '<figcaption>Fin</figcaption>');
      stage.append(two);
      clock = a;
    } else {
      // Pour « placer les aiguilles », on part d'une heure différente (ou de l'heure de début pour les durées)
      let start = q.from || { h: q.h, m: q.m };
      if (isSet && !q.from) {
        do { start = { h: 1 + Math.floor(Math.random() * 12), m: Math.floor(Math.random() * 12) * 5 }; }
        while ((start.h === q.h && start.m === q.m) || !separated(start.h, start.m) || start.m === q.m);
      }
      clock = createClock({ h: start.h, m: start.m, interactive: isSet, step: level.step || 5, minuteLabels: !!level.minuteLabels });
      stage.append(clock.el);
      if (q.visual === 'start') stage.insertAdjacentHTML('beforeend', `<span class="chip chip--dur">⏳ dure ${fmtDur(q.dur)}</span>`);
    }

    S.say(pick(GO));
    if (isSet) {
      S.goal(q.goal || (q.scene
        ? `Mahana fait ça à <b class="goal__time">${esc(q.prompt)}</b> : place les aiguilles !`
        : `Place les aiguilles sur <b class="goal__time">${esc(q.prompt)}</b>`));
      answers.innerHTML = `<p class="hint-line">Fais tourner les aiguilles avec ton doigt 👆</p><button class="btn btn--big btn--block" data-check>Valider ✔</button>`;
      const check = $('[data-check]');
      check.onclick = () => {
        if (over) return;
        const a = clock.get();
        if (a.h === q.h && a.m === q.m) {
          over = true;
          return success(q, attempts, () => { clock.lock(); check.disabled = true; }, check);
        }
        attempts++;
        fail(q, attempts, a, clock, () => { over = true; clock.set(q.h, q.m); clock.lock(); check.disabled = true; });
      };
    } else {
      S.goal(q.goal || (q.scene ? `C'est <b>${q.scene.moment}</b>. Quelle heure est-il ?` : 'Quelle heure est-il ?'));
      const order = shuffle(q.options);
      answers.innerHTML = `<div class="options">${order.map((o, i) => `<button class="option" data-i="${i}">${esc(o.text)}</button>`).join('')}</div>`;
      const opts = [...answers.querySelectorAll('.option')];
      opts.forEach((btn, i) => {
        btn.onclick = () => {
          if (over) return;
          const o = order[i];
          if (o.correct) {
            over = true;
            btn.classList.add('is-good');
            opts.forEach((b) => (b.disabled = true));
            return success(q, attempts, null, btn);
          }
          attempts++;
          btn.classList.add('is-bad'); btn.disabled = true;
          fail(q, attempts, o, clock, () => {
            over = true;
            opts.forEach((b, j) => { b.disabled = true; if (order[j].correct) b.classList.add('is-good'); });
          });
        };
      });
    }
  }

  function success(q, attempts, after, fromEl) {
    after?.();
    done++; S.progress(done / total);
    p.stats.correct++;
    if (attempts > 0) p.stats.recovered++;
    sfx.good();
    S.setMood('cheer');
    S.burst(fromEl);
    S.addCoins(attempts === 0 ? 2 : 1);
    S.say(`<b>${pick(PRAISE)}</b> ${attempts > 0 ? 'Tu as trouvé, bravo d\'avoir persévéré ! 💪' : ''}`);
    S.sheet('good', `<span>+${attempts === 0 ? 2 : 1} 🪙</span>`, [{ label: !queue.length ? 'Voir mes étoiles ⭐' : 'Continuer ➜', fn: next }]);
  }

  function fail(q, attempts, answer, clock, reveal) {
    errors++;
    p.stats.wrong++; save();
    sfx.oops();
    S.setMood('cheerup');
    if (attempts < 2) {
      const h = hintFor(level, q, answer);
      clock?.highlight(h.hand);
      S.say(`<b>${pick(AGAIN)}</b><br>${h.text}`);
      return;
    }
    reveal();
    clock?.highlight(null);
    S.setMood('happy');
    S.say(`Ce n'est pas grave, on apprend en se trompant ! 🌱<br>${solutionText(q)}`);
    if (requeued < 2) { queue.push(q); requeued++; }
    else { done++; S.progress(done / total); }
    S.sheet('reveal', '<span>On la retient ensemble !</span>', [
      ...(level.video ? [{ label: '📺 Revoir avec Maître Lucas', ghost: true, fn: () => openVideo(level.video, p) }] : []),
      { label: 'Continuer ➜', fn: next },
    ]);
  }

  S.progress(0);
  next();
}
