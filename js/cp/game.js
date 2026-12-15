// Écrans « leçon » et « jeu » des mondes du CP (maths et français).
// L'enfant ne sait pas encore bien lire : chaque consigne est lue à voix haute (voix française),
// et un bouton 🔊 permet toujours de la réécouter.
import { sayFr, sayBtn, bindSay, canSpeak, hasFrenchVoice, plain } from '../anglais/voice.js';
import { gameShell, PRAISE, AGAIN, pick, nb } from '../shell.js';
import { mahanaSVG, look } from '../mahana.js';
import { sfx } from '../sound.js';
import { save } from '../store.js';
import { esc, coinsHTML } from '../ui.js';

export const ROUND_SIZE = 8;
const GO_CP = ['À toi ! 🎋', 'Écoute bien 👂', 'Prends ton temps 🌿', 'Je crois en toi !'];
const NEXT = ['Et maintenant ?', 'À toi !', 'On continue !'];
// Forme de la consigne, sans le mot écouté ni les nombres : sert à voir si elle se répète
const frame = (q) => q.say.replace(q.audio || '\0', '').replace(/\d+/g, '#');
const sayFrBtn = (text, cls = '') => sayBtn(plain(text), cls, 'fr');
const hush = () => globalThis.speechSynthesis?.cancel();

// ---------------- Leçon ----------------

export function renderLesson(root, level, p, nav) {
  root.innerHTML = `
  <div class="screen lesson lesson--cp">
    <header class="topbar">
      <button class="icon-btn" data-back aria-label="Retour">←</button>
      <h1 class="topbar__title">${level.emoji} ${esc(level.title)}</h1>
      ${coinsHTML(p.coins)}
    </header>
    <div class="talk">
      ${mahanaSVG({ mood: 'happy', ...look(p), size: 84 })}
      <div class="bubble">${level.intro} ${sayFrBtn(level.sayIntro || level.intro, 'say--inline')}</div>
    </div>
    <div data-novoice></div>
    ${level.example ? `<div class="card cp-example">${level.example}</div>` : ''}
    <div class="sticky-cta"><button class="btn btn--big btn--block" data-play>C'est parti ! 🎮</button></div>
  </div>`;
  bindSay(root);
  setTimeout(() => sayFr(level.sayIntro || level.intro), 300);
  noVoiceWarning(root.querySelector('[data-novoice]'));
  root.querySelector('[data-back]').onclick = () => { sfx.tap(); hush(); nav(`#/monde/${level.world}`); };
  root.querySelector('[data-play]').onclick = () => { sfx.tap(); nav(`#/jeu/${level.id}`); };
}

function noVoiceWarning(el) {
  setTimeout(() => {
    if (canSpeak() && hasFrenchVoice()) return;
    el.innerHTML = `<div class="card card--tip"><span class="card__icon">🔇</span><p>Cet appareil n'a pas de voix française : les consignes ne pourront pas être lues à voix haute.
      <small>Pour l'ajouter : Paramètres › Langues › Synthèse vocale, puis installer « Français (France) ».</small></p></div>`;
  }, 1200);
}

// ---------------- Jeu ----------------

export const makeRound = (level) => Array.from({ length: ROUND_SIZE }, () => level.make());

export function renderGame(root, level, p, nav) {
  const replay = () => renderGame(root, level, p, nav);
  const S = gameShell(root, level, p, nav, replay);
  const { $ } = S;
  root.querySelector('.game').classList.add('game--cp');
  const queue = makeRound(level);
  const total = queue.length;
  let done = 0, errors = 0, requeued = 0, prev = null;

  function next() {
    S.closeSheet();
    if (!queue.length) return S.finish(errors, [1, 4]);
    ask(queue.shift());
  }

  function ask(q) {
    let attempts = 0, over = false;
    S.setMood('happy');
    S.goal(`<span>${q.goal}</span> ${sayFrBtn(q.say, 'say--inline')}`);
    S.say(pick(GO_CP));
    const stage = $('[data-stage]');
    stage.innerHTML = (q.big ? `<button class="listen-big" data-say="${esc(q.audio)}" data-lang="fr">🔊<small>Écouter encore</small></button>` : '')
      + nb(q.stage || '') // espace insécable : le « ? » ne part pas seul à la ligne
      + (q.audio && !q.big ? sayFrBtn(q.audio, 'say--corner') : '');
    stage.dataset.answer = q.answer;
    bindSay(stage);
    bindSay($('[data-goal]'));
    // Même consigne que la question d'avant : on ne dit que l'essentiel (le 🔊 relit toute la consigne)
    const said = !prev || frame(q) !== frame(prev) ? q.say : q.short || q.audio || (q.say === prev.say ? pick(NEXT) : q.say);
    prev = q;
    setTimeout(() => sayFr(said), 250);

    const answers = $('[data-answers]');
    const cls = { pics: 'options--pics', two: 'options--two', three: 'options--three', words: 'options--words' }[q.layout] || '';
    answers.innerHTML = `<div class="options options--cp ${cls}">${q.options.map((o, i) => `<button class="option" data-i="${i}" data-key="${esc(o.key)}">${o.html}${q.optSay && o.say ? `<span class="opt-say" data-osay="${esc(o.say)}" aria-label="Écouter">🔊</span>` : ''}</button>`).join('')}</div>`;
    const opts = [...answers.querySelectorAll('.option')];
    opts.forEach((btn, i) => {
      btn.onclick = (e) => {
        // le petit 🔊 d'une image dit son nom, sans répondre
        const ear = e.target.closest('[data-osay]');
        if (ear) { sayFr(ear.dataset.osay, { manual: true }); return; }
        if (over) return;
        const o = q.options[i];
        if (o.correct) {
          over = true;
          btn.classList.add('is-good');
          opts.forEach((b) => (b.disabled = true));
          return success(q, attempts, btn);
        }
        attempts++;
        btn.classList.add('is-bad'); btn.disabled = true;
        const left = opts.filter((b) => !b.disabled).length;
        fail(q, attempts, o, left, () => {
          over = true;
          opts.forEach((b, j) => { b.disabled = true; if (q.options[j].correct) b.classList.add('is-good'); });
        });
      };
    });
  }

  function fill(q) {
    if (q.fill === undefined) return;
    $('[data-stage] .blank')?.replaceWith(Object.assign(document.createElement('b'), { innerHTML: String(q.fill), className: 'filled' }));
  }

  function success(q, attempts, fromEl) {
    done++; S.progress(done / total);
    p.stats.correct++;
    if (attempts > 0) p.stats.recovered++;
    sfx.good();
    fill(q);
    const praise = pick(PRAISE);
    sayFr(`${praise} ${q.good.say}`);
    S.setMood('cheer');
    S.burst(fromEl);
    S.addCoins(attempts === 0 ? 2 : 1);
    S.say(`<b>${praise}</b><br>${q.good.html} ${sayFrBtn(q.good.say, 'say--inline')}`);
    bindSay($('[data-bubble]'));
    S.sheet('good', `<span>+${attempts === 0 ? 2 : 1} 🪙</span>`, [{ label: !queue.length ? 'Voir mes étoiles ⭐' : 'Continuer ➜', fn: next }]);
  }

  function fail(q, attempts, wrong, left, reveal) {
    errors++;
    p.stats.wrong++; save();
    sfx.oops();
    S.setMood('cheerup');
    const h = q.hint(wrong.key);
    // Un indice, puis un deuxième essai ; s'il ne reste qu'une réponse (un/une…), on la montre directement
    if (attempts < 2 && left > 1 && h.html) {
      const again = pick(AGAIN);
      S.say(`<b>${again}</b><br>${h.html} ${sayFrBtn(h.say || q.say, 'say--inline')}`);
      bindSay($('[data-bubble]'));
      sayFr(`${again} ${h.say || q.say}`);
      return;
    }
    reveal();
    fill(q);
    S.setMood('happy');
    sayFr(`Ce n'est pas grave. ${q.good.say}`);
    S.say(`Ce n'est pas grave, on apprend en se trompant ! 🌱<br>${q.good.html} ${sayFrBtn(q.good.say, 'say--inline')}`);
    bindSay($('[data-bubble]'));
    if (requeued < 2) { queue.push(level.make()); requeued++; } else { done++; S.progress(done / total); }
    S.sheet('reveal', '<span>On la retient ensemble !</span>', [{ label: 'Continuer ➜', fn: next }]);
  }

  // Quitter le jeu coupe la voix
  root.querySelector('[data-quit]').addEventListener('click', hush);
  S.progress(0);
  next();
}
