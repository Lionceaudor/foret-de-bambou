// Écrans « leçon » et « jeux » du Sentier de la Découverte (anglais).
import { article } from './levels.js';
import { bodyBoard, nextCharacter } from './body.js';
import { speak, sayBtn, bindSay, canSpeak, hasEnglishVoice } from './voice.js';
import { gameShell, PRAISE, GO, AGAIN, pick } from '../shell.js';
import { mahanaSVG } from '../mahana.js';
import { sfx } from '../sound.js';
import { save } from '../store.js';
import { esc, coinsHTML } from '../ui.js';

export const ROUND_SIZE = 8;
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
// n mots différents, en évitant de reprendre trop vite les mêmes
const sample = (words, n) => {
  const out = [];
  while (out.length < n) out.push(...shuffle(words));
  return out.slice(0, n);
};

// ---------------- Leçon ----------------

export function renderLesson(root, level, p, nav) {
  const vocab = level.plural
    ? level.words.flatMap((w) => [{ en: w.en, fr: w.fr, pic: w.pic }, { en: w.pl, fr: 'plusieurs', pic: w.plPic }])
    : level.words;
  root.innerHTML = `
  <div class="screen lesson">
    <header class="topbar">
      <button class="icon-btn" data-back aria-label="Retour">←</button>
      <h1 class="topbar__title">${level.emoji} ${esc(level.title)}</h1>
      ${coinsHTML(p.coins)}
    </header>
    <div class="talk">
      ${mahanaSVG({ mood: 'happy', accessory: p.wearing, fur: p.fur, size: 84 })}
      <div class="bubble">Aujourd'hui : <b>${esc(level.subtitle)}</b> !<br>${level.intro}</div>
    </div>
    <div data-novoice></div>
    ${level.phrases ? `<div class="card phrases">${level.phrases.map(([en, fr]) => `
      <div class="phrase">${sayBtn(en)}<span><b lang="en">${esc(en)}</b><small>${esc(fr)}</small></span></div>`).join('')}</div>` : ''}
    <div class="vocab">
      ${vocab.map((w) => `
        <button class="vocab__item" data-say="${esc(w.en)}">
          <span class="vocab__pic">${(nextCharacter(), w.pic())}</span>
          <span class="vocab__say">🔊</span><b lang="en">${esc(w.en)}</b>${w.fr ? `<small>${esc(w.fr)}</small>` : ''}
        </button>`).join('')}
    </div>
    ${level.tip ? `<div class="card card--tip"><span class="card__icon">💡</span><p>${esc(level.tip)}</p></div>` : ''}
    <div class="sticky-cta"><button class="btn btn--big btn--block" data-play>C'est parti ! 🎮</button></div>
  </div>`;
  bindSay(root);
  noVoiceWarning(root.querySelector('[data-novoice]'));
  root.querySelector('[data-back]').onclick = () => { sfx.tap(); nav(`#/monde/${level.world}`); };
  root.querySelector('[data-play]').onclick = () => { sfx.tap(); nav(`#/jeu/${level.id}`); };
}

function noVoiceWarning(el) {
  // Les voix se chargent un peu après l'ouverture de la page
  setTimeout(() => {
    if (canSpeak() && hasEnglishVoice()) return;
    el.innerHTML = `<div class="card card--tip"><span class="card__icon">🔇</span><p>Cet appareil n'a pas de voix anglaise : les mots ne pourront pas être prononcés.
      <small>Pour l'ajouter : Paramètres › Langues › Synthèse vocale, puis installer « English (United Kingdom) ».</small></p></div>`;
  }, 1200);
}

// ---------------- Jeux ----------------

export function renderGame(root, level, p, nav) {
  const replay = () => renderGame(root, level, p, nav);
  if (level.game === 'memory') return renderMemory(root, level, p, nav, replay);
  if (level.game === 'point') return renderPoint(root, level, p, nav, replay);
  return renderQuiz(root, level, p, nav, replay);
}

// ---------- Génération des questions ----------

const picOpt = (w, correct) => ({ key: w.en, html: `<span class="opt-pic">${w.pic()}</span>`, correct });
const wordOpt = (w, correct) => ({ key: w.en, html: `<span lang="en">${esc(w.en)}</span>`, correct });

function choices(level, w, make) {
  const others = shuffle(level.words.filter((x) => x.en !== w.en)).slice(0, (level.n || 4) - 1);
  return shuffle([make(w, true), ...others.map((o) => make(o, false))]);
}

function makeQuestion(level, type, w) {
  nextCharacter(); // les images du corps de cette question montrent toutes le même enfant
  switch (type) {
    case 'listen':
      return { type, w, audio: w.en, answer: w.en, after: w.en, goal: 'Écoute et touche la bonne image 👂', options: choices(level, w, picOpt), pics: true };
    case 'readpic':
      return { type, w, answer: w.en, after: w.en, goal: 'Lis le mot et touche la bonne image 👀', stage: `<div class="en-word" lang="en">${esc(w.en)}</div>`, options: choices(level, w, picOpt), pics: true };
    case 'readword':
      return { type, w, answer: w.en, after: w.en, goal: 'Comment dit-on en anglais ?', stage: `<div class="en-pic">${w.pic()}</div>`, options: choices(level, w, wordOpt) };
    case 'plural': {
      const many = Math.random() < 0.5;
      const ans = many ? w.pl : w.en;
      return { type, w, many, answer: ans, after: ans, goal: 'Un seul ou plusieurs ?', stage: `<div class="en-pic">${many ? w.plPic() : w.pic()}</div>`,
        options: [{ key: w.en, html: `<span lang="en">${w.en}</span>`, correct: !many }, { key: w.pl, html: `<span lang="en">${w.pl}</span>`, correct: many }] };
    }
    case 'sentence':
      return { type, w, answer: w.en, after: `This is my ${w.en}.`, goal: 'Complète la phrase de Mahana',
        stage: `<div class="en-pic">${w.pic()}</div><div class="en-sentence" lang="en">This is my <span class="blank">?</span></div>`, options: choices(level, w, wordOpt) };
    case 'count': {
      const e = pick(['🐼', '🍎', '🐟', '⭐', '🎈', '🐞', '🌸', '🍪']);
      return { type, w, audio: 'How many?', answer: w.en, after: w.en, goal: '<b lang="en">How many?</b> Compte, puis réponds en anglais !',
        stage: `<div class="count">${Array.from({ length: w.n }, () => `<span>${e}</span>`).join('')}</div>`, options: choices(level, w, wordOpt) };
    }
    case 'colourof': {
      const [thing, colour] = w;
      const cw = level.words.find((x) => x.en === colour);
      const opt = (x, correct) => ({ key: x.en, html: `<span class="opt-swatch" style="--c:${x.c}"></span><span lang="en">${esc(x.en)}</span>`, correct });
      return { type, w: cw, audio: 'What colour is it?', answer: colour, after: `It's ${colour}!`, goal: '<b lang="en">What colour is it?</b>',
        stage: `<div class="en-pic"><span class="pic-emoji">${thing}</span></div>`, options: choices(level, cw, opt) };
    }
    case 'whatsthis':
      return { type, w, audio: "What's this?", answer: w.en, after: `It's ${article(w.en)} ${w.en}.`, goal: `<b lang="en">What's this?</b>`,
        stage: `<div class="en-pic">${w.pic()}</div><div class="en-sentence" lang="en">It's ${article(w.en)} <span class="blank">?</span></div>`,
        options: choices(level, w, wordOpt) };
    default: throw new Error(`type inconnu : ${type}`);
  }
}

export function makeRound(level) {
  const pool = level.types[0] === 'colourof' ? level.things : level.words;
  const targets = sample(pool, ROUND_SIZE);
  return targets.map((w, i) => makeQuestion(level, level.types[i % level.types.length], w));
}

// ---------- Quiz : une question à la fois ----------

function renderQuiz(root, level, p, nav, replay) {
  const S = gameShell(root, level, p, nav, replay);
  const { $ } = S;
  const queue = makeRound(level);
  const total = queue.length;
  let done = 0, errors = 0, requeued = 0;

  function next() {
    S.closeSheet();
    if (!queue.length) return S.finish(errors, [1, 4]);
    ask(queue.shift());
  }

  function ask(q) {
    let attempts = 0, over = false;
    S.setMood('happy');
    S.goal(q.goal);
    S.say(pick(GO));
    const stage = $('[data-stage]');
    stage.innerHTML = (q.type === 'listen' ? `<button class="listen-big" data-say="${esc(q.audio)}">🔊<small>Écouter encore</small></button>` : '')
      + (q.stage || '')
      + (q.audio && q.type !== 'listen' ? sayBtn(q.audio, 'say--corner') : '');
    stage.dataset.answer = q.answer;
    bindSay(stage);
    if (q.audio) setTimeout(() => speak(q.audio), 250);

    const answers = $('[data-answers]');
    answers.innerHTML = `<div class="options ${q.pics ? 'options--pics' : ''} ${q.options.length === 2 ? 'options--two' : ''}">${q.options.map((o, i) => `<button class="option" data-i="${i}" data-key="${esc(o.key)}">${o.html}</button>`).join('')}</div>`;
    const opts = [...answers.querySelectorAll('.option')];
    opts.forEach((btn, i) => {
      btn.onclick = () => {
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
        fail(q, attempts, o, () => {
          over = true;
          opts.forEach((b, j) => { b.disabled = true; if (q.options[j].correct) b.classList.add('is-good'); });
        });
      };
    });
  }

  function success(q, attempts, fromEl) {
    done++; S.progress(done / total);
    p.stats.correct++;
    if (attempts > 0) p.stats.recovered++;
    sfx.good();
    speak(q.after);
    $('.blank')?.replaceWith(Object.assign(document.createElement('b'), { textContent: q.answer, className: 'filled' }));
    S.setMood('cheer');
    S.burst(fromEl);
    S.addCoins(attempts === 0 ? 2 : 1);
    S.say(`<b>${pick(PRAISE)}</b> <span lang="en">${esc(q.after)}</span> ${sayBtn(q.after, 'say--inline')}`);
    bindSay($('[data-bubble]'));
    S.sheet('good', `<span>+${attempts === 0 ? 2 : 1} 🪙</span>`, [{ label: !queue.length ? 'Voir mes étoiles ⭐' : 'Continuer ➜', fn: next }]);
  }

  function hint(q, wrong) {
    switch (q.type) {
      case 'listen':
        speak(wrong.key); speak(q.audio, { queue: true });
        return `Ça, c'est <b lang="en">${esc(wrong.key)}</b>.<br>Écoute encore le mot à trouver 👂`;
      case 'readpic':
        speak(wrong.key);
        return `Ça, c'est <b lang="en">${esc(wrong.key)}</b>.<br>Cherche l'image de <b lang="en">${esc(q.answer)}</b> !`;
      case 'plural':
        return q.many
          ? `Regarde bien : il y en a <b>plusieurs</b> !${q.w.en === 'foot' ? '<br>Attention : <b>foot → feet</b> 🦶' : ' On ajoute un <b>s</b>.'}`
          : 'Regarde bien : il n\'y en a <b>qu\'un seul</b> !';
      case 'count':
        speak(wrong.key);
        return `<b lang="en">${esc(wrong.key)}</b>, ce n'est pas ça.<br>Recompte doucement, en touchant chaque image avec ton doigt 👆`;
      default:
        speak(wrong.key);
        return `<b lang="en">${esc(wrong.key)}</b>, ce n'est pas ça.<br>Le mot commence par la lettre <b>${esc(q.answer[0].toUpperCase())}</b>…`;
    }
  }

  function fail(q, attempts, wrong, reveal) {
    errors++;
    p.stats.wrong++; save();
    sfx.oops();
    S.setMood('cheerup');
    if (attempts < 2) {
      S.say(`<b>${pick(AGAIN)}</b><br>${hint(q, wrong)}`);
      return;
    }
    reveal();
    S.setMood('happy');
    speak(q.after, { queue: q.type === 'listen' });
    S.say(`Ce n'est pas grave, on apprend en se trompant ! 🌱<br>La réponse : <b lang="en">${esc(q.after)}</b> ${sayBtn(q.after, 'say--inline')}`);
    bindSay($('[data-bubble]'));
    if (requeued < 2) { queue.push(makeQuestion(level, q.type, q.type === 'colourof' ? level.things.find((t) => t[1] === q.answer) : q.w)); requeued++; }
    else { done++; S.progress(done / total); }
    S.sheet('reveal', '<span>On la retient ensemble !</span>', [{ label: 'Continuer ➜', fn: next }]);
  }

  S.progress(0);
  next();
}

// ---------- « Can you show me your… ? » : toucher la partie du corps ----------

const ACCEPT = { hand: ['hand', 'finger'], foot: ['foot', 'toe'] };
const showHi = (part) => (ACCEPT[part] || [part]).map((x) => ({ part: x }));

function renderPoint(root, level, p, nav, replay) {
  const S = gameShell(root, level, p, nav, replay);
  const { $ } = S;
  const queue = sample(level.words, ROUND_SIZE).map((w) => w.en);
  const total = queue.length;
  let done = 0, errors = 0, requeued = 0;

  function next() {
    S.closeSheet();
    if (!queue.length) return S.finish(errors, [1, 4]);
    ask(queue.shift());
  }

  function ask(part) {
    let attempts = 0, over = false;
    const question = `Can you show me your ${part}?`;
    S.setMood('happy');
    S.goal(`<span lang="en">Can you show me your… ?</span> ${sayBtn(question, 'say--inline')}`);
    S.say(`<b lang="en">${esc(question)}</b><br><small>Touche la bonne partie du corps 👆</small>`);
    const stage = $('[data-stage]');
    stage.dataset.answer = part;
    const kid = nextCharacter();
    const draw = (hi = []) => { stage.innerHTML = bodyBoard(hi, kid); };
    draw();
    $('[data-answers]').innerHTML = '';
    bindSay($('[data-goal]'));
    setTimeout(() => speak(question), 250);

    stage.onclick = (e) => {
      if (over) return;
      const el = e.target.closest('[data-part]');
      if (!el) { S.say(`Touche une partie du corps ! 👆<br><b lang="en">${esc(question)}</b>`); speak(question); return; }
      const got = el.dataset.part;
      if ((ACCEPT[part] || [part]).includes(got)) {
        over = true;
        done++; S.progress(done / total);
        p.stats.correct++;
        if (attempts > 0) p.stats.recovered++;
        draw(showHi(part));
        sfx.good(); speak(`This is my ${part}.`);
        S.setMood('cheer');
        S.burst(stage.querySelector('.hi'));
        S.addCoins(attempts === 0 ? 2 : 1);
        S.say(`<b>${pick(PRAISE)}</b> <span lang="en">This is my ${part}.</span> ${sayBtn(`This is my ${part}.`, 'say--inline')}`);
        bindSay($('[data-bubble]'));
        return S.sheet('good', `<span>+${attempts === 0 ? 2 : 1} 🪙</span>`, [{ label: !queue.length ? 'Voir mes étoiles ⭐' : 'Continuer ➜', fn: next }]);
      }
      attempts++; errors++;
      p.stats.wrong++; save();
      sfx.oops();
      S.setMood('cheerup');
      draw([{ part: got, side: el.dataset.side || null }]);
      if (attempts < 2) {
        speak(got); speak(question, { queue: true });
        S.say(`<b>${pick(AGAIN)}</b><br>Ça, c'est <b lang="en">${esc(got)}</b>. Écoute encore : <b lang="en">${esc(question)}</b>`);
        return;
      }
      over = true;
      draw(showHi(part));
      S.setMood('happy');
      speak(`This is my ${part}.`);
      S.say(`Ce n'est pas grave ! 🌱 Regarde, en jaune : <b lang="en">${esc(part)}</b> ${sayBtn(part, 'say--inline')}`);
      bindSay($('[data-bubble]'));
      if (requeued < 2) { queue.push(part); requeued++; } else { done++; S.progress(done / total); }
      S.sheet('reveal', '<span>On la retient ensemble !</span>', [{ label: 'Continuer ➜', fn: next }]);
    };
  }

  S.progress(0);
  next();
}

// ---------- Memory : mot ↔ image ----------

const BOARDS = 2;
const PAIRS = 4;

function renderMemory(root, level, p, nav, replay) {
  const S = gameShell(root, level, p, nav, replay);
  const { $ } = S;
  const all = sample(level.words, BOARDS * PAIRS);
  let board = 0, found = 0, errors = 0;

  function startBoard() {
    S.closeSheet();
    const words = all.slice(board * PAIRS, board * PAIRS + PAIRS);
    const cards = shuffle(words.flatMap((w, i) => [{ pair: i, kind: 'pic', w }, { pair: i, kind: 'word', w }]));
    let open = [], busy = false, pairsLeft = PAIRS;
    S.setMood('happy');
    S.goal(`Trouve les paires <b>mot</b> + <b>image</b> ! <small>(${board + 1}/${BOARDS})</small>`);
    S.say(board === 0 ? 'Retourne 2 cartes ! 🃏 Écoute bien les mots.' : 'Encore une grille !');
    $('[data-answers]').innerHTML = '';
    const stage = $('[data-stage]');
    stage.innerHTML = '<div class="memory memory--en"></div>';
    const grid = stage.querySelector('.memory');

    cards.forEach((c) => {
      const btn = document.createElement('button');
      btn.className = 'mcard';
      btn.dataset.pair = c.pair;
      btn.setAttribute('aria-label', 'Carte cachée');
      btn.innerHTML = `<div class="mcard__inner"><div class="mcard__back">🎋</div><div class="mcard__front">${c.kind === 'pic' ? `<span class="opt-pic">${(nextCharacter(), c.w.pic())}</span>` : `<span class="mcard__word" lang="en">${esc(c.w.en)}</span>`}</div></div>`;
      btn.onclick = () => flip(btn, c);
      grid.append(btn);
    });

    function flip(btn, c) {
      if (busy || btn.classList.contains('is-open')) return;
      sfx.tap();
      speak(c.w.en);
      btn.classList.add('is-open');
      open.push({ btn, c });
      if (open.length < 2) return;
      const [a, b] = open;
      open = [];
      busy = true;
      if (a.c.pair === b.c.pair && a.c.kind !== b.c.kind) {
        setTimeout(() => {
          a.btn.classList.add('is-matched'); b.btn.classList.add('is-matched');
          sfx.good(); S.setMood('cheer'); S.burst(b.btn, 25);
          S.addCoins(2);
          p.stats.correct++; save();
          found++; pairsLeft--;
          S.progress(found / (BOARDS * PAIRS));
          S.say(`<b>${pick(PRAISE)}</b> <b lang="en">${esc(a.c.w.en)}</b>${a.c.w.fr ? `, c'est ${esc(a.c.w.fr)} !` : ' !'}`);
          busy = false;
          if (!pairsLeft) {
            board++;
            if (board < BOARDS) S.sheet('good', 'Grille terminée ! 🎉', [{ label: 'Grille suivante ➜', fn: startBoard }]);
            else S.sheet('good', 'Toutes les paires trouvées ! 🎉', [{ label: 'Voir mes étoiles ⭐', fn: () => S.finish(errors, [5, 10]) }]);
          }
        }, 350);
      } else {
        errors++;
        p.stats.wrong++; save();
        S.setMood('cheerup');
        S.say(a.c.kind === b.c.kind
          ? (a.c.kind === 'pic' ? 'Ce sont 2 images ! Il faut un <b>mot</b> et une <b>image</b>.' : 'Ce sont 2 mots ! Il faut un <b>mot</b> et une <b>image</b>.')
          : `<b lang="en">${esc(a.c.w.en)}</b> et <b lang="en">${esc(b.c.w.en)}</b>, ce n'est pas pareil. Retiens bien où elles sont ! 🧠`);
        setTimeout(() => {
          sfx.oops();
          a.btn.classList.remove('is-open'); b.btn.classList.remove('is-open');
          busy = false;
        }, 1400);
      }
    }
  }

  S.progress(0);
  startBoard();
}
