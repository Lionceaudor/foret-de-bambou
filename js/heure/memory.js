// Étape 7 : memory « horloge ↔ réveil digital ».
import { createClock, digitalHTML } from './clock.js';
import { written, pad } from './format.js';
import { gameShell, PRAISE, pick } from '../shell.js';
import { shuffle } from './levels.js';
import { sfx } from '../sound.js';
import { save } from '../store.js';

const BOARDS = 2;
const PAIRS = 4;

function makeBoard() {
  const used = new Set();
  const cards = [];
  for (let i = 0; i < PAIRS; i++) {
    let h, m;
    do { h = 1 + Math.floor(Math.random() * 12); m = pick([0, 15, 30, 45, 15, 45, 10, 20, 40, 50]); } while (used.has(`${h}:${m}`) || used.has(`h${h}`));
    used.add(`${h}:${m}`); used.add(`h${h}`); // heures toutes différentes : on lit vraiment les deux aiguilles
    const pm = h < 8 && Math.random() < 0.5; // certains réveils affichent l'heure de l'après-midi
    cards.push({ pair: i, kind: 'clock', h, m });
    cards.push({ pair: i, kind: 'digital', h, m, d: pm ? h + 12 : h });
  }
  return shuffle(cards);
}

export function renderMemory(root, level, p, nav, replay) {
  const S = gameShell(root, level, p, nav, replay);
  const { $ } = S;
  let board = 0, found = 0, errors = 0;

  function startBoard() {
    S.closeSheet();
    const cards = makeBoard();
    let open = [], busy = false, pairsLeft = PAIRS;
    S.setMood('happy');
    S.goal(`Trouve les paires <b>horloge</b> + <b>réveil</b> ! <small>(${board + 1}/${BOARDS})</small>`);
    S.say(board === 0 ? 'Retourne 2 cartes ! 🃏' : 'Encore une grille !');
    $('[data-answers]').innerHTML = '';
    const stage = $('[data-stage]');
    stage.innerHTML = '<div class="memory"></div>';
    const grid = stage.querySelector('.memory');

    cards.forEach((c, i) => {
      const btn = document.createElement('button');
      btn.className = 'mcard';
      btn.dataset.i = i;
      btn.dataset.pair = c.pair;
      btn.setAttribute('aria-label', 'Carte cachée');
      btn.innerHTML = `<div class="mcard__inner"><div class="mcard__back">🎋</div><div class="mcard__front"></div></div>`;
      const front = btn.querySelector('.mcard__front');
      if (c.kind === 'clock') front.append(createClock({ h: c.h, m: c.m }).el);
      else front.innerHTML = digitalHTML(c.d, c.m);
      btn.onclick = () => flip(btn, c);
      grid.append(btn);
    });

    function flip(btn, c) {
      if (busy || btn.classList.contains('is-open')) return;
      sfx.tap();
      btn.classList.add('is-open');
      open.push({ btn, c });
      if (open.length < 2) return;
      const [a, b] = open;
      open = [];
      if (a.c.pair === b.c.pair) {
        busy = true;
        setTimeout(() => {
          a.btn.classList.add('is-matched'); b.btn.classList.add('is-matched');
          sfx.good(); S.setMood('cheer'); S.burst(b.btn, 25);
          S.addCoins(2);
          p.stats.correct++; save();
          found++; pairsLeft--;
          S.progress(found / (BOARDS * PAIRS));
          const dig = a.c.kind === 'digital' ? a.c : b.c;
          S.say(dig.d !== dig.h
            ? `<b>${pick(PRAISE)}</b> ${pad(dig.d)}:${pad(dig.m)}, c'est bien ${written(dig.h, dig.m)} de l'après-midi !`
            : `<b>${pick(PRAISE)}</b> Il est ${written(dig.h, dig.m)} !`);
          busy = false;
          if (!pairsLeft) {
            board++;
            if (board < BOARDS) S.sheet('good', 'Grille terminée ! 🎉', [{ label: 'Grille suivante ➜', fn: startBoard }]);
            else S.sheet('good', 'Toutes les paires trouvées ! 🎉', [{ label: 'Voir mes étoiles ⭐', fn: () => S.finish(errors, [5, 10]) }]);
          }
        }, 350);
      } else {
        busy = true;
        errors++;
        p.stats.wrong++; save();
        S.setMood('cheerup');
        if (a.c.kind === b.c.kind) {
          S.say(a.c.kind === 'clock' ? 'Ce sont 2 horloges ! Il faut une horloge <b>et</b> un réveil.' : 'Ce sont 2 réveils ! Il faut une horloge <b>et</b> un réveil.');
        } else {
          const cl = a.c.kind === 'clock' ? a.c : b.c;
          const dg = a.c.kind === 'clock' ? b.c : a.c;
          S.say(`Pas la même heure : l'horloge montre <b>${written(cl.h, cl.m)}</b>, le réveil <b>${pad(dg.d)}:${pad(dg.m)}</b>. Retiens bien où elles sont ! 🧠`);
        }
        setTimeout(() => {
          sfx.oops();
          a.btn.classList.remove('is-open'); b.btn.classList.remove('is-open');
          busy = false;
        }, 1300);
      }
    }
  }

  S.progress(0);
  startBoard();
}
