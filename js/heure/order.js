// Étape 8 : « La journée de Mahana » — ranger des activités dans l'ordre chronologique.
import { createClock } from './clock.js';
import { written } from './format.js';
import { gameShell, PRAISE, AGAIN, pick } from '../shell.js';
import { shuffle } from './levels.js';
import { sfx } from '../sound.js';
import { save } from '../store.js';
import { esc } from '../ui.js';

const DAY = [
  { e: '🛏️', t: 'Mahana se réveille', at: [[7, 0], [7, 15], [7, 30]] },
  { e: '🎒', t: "Départ pour l'école", at: [[8, 15], [8, 20]] },
  { e: '📚', t: 'Lecture en classe', at: [[9, 0], [9, 30], [10, 15]] },
  { e: '🍽️', t: 'Déjeuner à la cantine', at: [[12, 0], [12, 15]] },
  { e: '🎨', t: 'Arts plastiques', at: [[14, 0], [14, 30]] },
  { e: '🍪', t: 'Le goûter', at: [[16, 30], [16, 45]] },
  { e: '🛁', t: 'Le bain', at: [[18, 30], [18, 45]] },
  { e: '🍝', t: 'Le dîner', at: [[19, 15], [19, 30]] },
  { e: '🌙', t: 'Au lit !', at: [[20, 30], [20, 45]] },
];
const PM = [['🎨', 'Peinture'], ['🧪', 'Expériences'], ['🏃', 'Course'], ['🎵', 'Musique'], ['🧩', 'Puzzle'], ['🌱', 'Jardinage'], ['📖', 'Lecture'], ['🎲', 'Jeu de société']];
const AM = [['📚', 'Lecture'], ['✏️', 'Dictée'], ['🔢', 'Calcul'], ['🎶', 'Chant'], ['⚽', 'Récréation'], ['🌍', 'Géographie'], ['🔬', 'Sciences'], ['🖍️', 'Dessin']];

// Deux heures différentes, deux activités par heure : il faut comparer heures ET minutes
function closeTimes(hours) {
  const [h1, h2] = shuffle(hours).slice(0, 2);
  const out = [];
  for (const h of [h1, h2]) {
    const ms = shuffle([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]).slice(0, 2);
    ms.forEach((m) => out.push([h, m]));
  }
  return out;
}

function makeBoards() {
  const day = shuffle(DAY).slice(0, 4).map((a) => { const [h, m] = pick(a.at); return { e: a.e, t: a.t, h, m }; });
  const pmTimes = closeTimes([13, 14, 15, 16, 17]);
  const amTimes = closeTimes([8, 9, 10, 11]);
  const pmClock = closeTimes([1, 2, 3, 4, 5]);
  const acts = (list, times) => shuffle(list).slice(0, 4).map(([e, t], i) => ({ e, t, h: times[i][0], m: times[i][1] }));
  return [
    { goal: 'Range la journée de Mahana dans l\'ordre, de la plus <b>tôt</b> à la plus <b>tard</b> !', items: day, clocks: false },
    { goal: 'Mercredi <b>après-midi</b> : range les activités de Mahana dans l\'ordre !', items: acts(PM, pmTimes), clocks: false },
    { goal: 'Ce <b>matin</b> à l\'école : range les activités dans l\'ordre !', items: acts(AM, amTimes), clocks: true },
    { goal: 'Cet <b>après-midi</b> : range les activités dans l\'ordre !', items: acts(PM, pmClock), clocks: true },
  ];
}

export function renderOrder(root, level, p, nav, replay) {
  const S = gameShell(root, level, p, nav, replay);
  const { $ } = S;
  const boards = makeBoards();
  let b = 0, errors = 0;

  function startBoard() {
    S.closeSheet();
    const board = boards[b];
    const items = shuffle(board.items);
    const expected = [...items].sort((x, y) => x.h * 60 + x.m - (y.h * 60 + y.m));
    let step = 0, stepErrors = 0, boardErrors = 0;
    S.setMood('happy');
    S.goal(`${board.goal} <small>(${b + 1}/${boards.length})</small>`);
    S.say(b === 0 ? 'Touche d\'abord l\'activité la plus tôt 👆' : 'À toi de jouer ! 🎋');
    $('[data-answers]').innerHTML = '';
    const stage = $('[data-stage]');
    stage.innerHTML = `<div class="order ${board.clocks ? 'order--clocks' : ''}"></div>`;
    const grid = stage.querySelector('.order');

    items.forEach((it) => {
      const btn = document.createElement('button');
      btn.className = 'ocard';
      btn.innerHTML = `<span class="ocard__num"></span><span class="ocard__title"><span class="ocard__emoji">${it.e}</span>${esc(it.t)}</span>`;
      if (board.clocks) btn.append(createClock({ h: it.h, m: it.m }).el);
      else btn.insertAdjacentHTML('beforeend', `<span class="ocard__time">${written(it.h, it.m)}</span>`);
      btn.onclick = () => tap(btn, it);
      it.btn = btn;
      btn.dataset.t = it.h * 60 + it.m;
      grid.append(btn);
    });

    function tap(btn, it) {
      if (btn.classList.contains('is-placed')) return;
      const want = expected[step];
      if (it === want) {
        step++;
        stepErrors = 0;
        grid.querySelectorAll('.is-hint').forEach((x) => x.classList.remove('is-hint'));
        btn.classList.add('is-placed');
        btn.querySelector('.ocard__num').textContent = step;
        sfx.star(step - 1);
        p.stats.correct++;
        if (step < expected.length) {
          S.setMood('happy');
          S.say(step === 1 ? 'Oui ! Et ensuite ?' : pick(['Oui ! Et après ?', 'Bien vu ! La suivante ?', 'Continue comme ça !']));
          save();
          return;
        }
        // tableau terminé
        const coins = boardErrors === 0 ? 4 : 3;
        S.addCoins(coins);
        S.setMood('cheer');
        sfx.good();
        S.burst(btn, 40);
        S.progress((b + 1) / boards.length);
        S.say(`<b>${pick(PRAISE)}</b> ${expected.map((x) => x.e).join(' ➜ ')}`);
        b++;
        if (b < boards.length) S.sheet('good', `+${coins} 🪙`, [{ label: 'Continuer ➜', fn: startBoard }]);
        else S.sheet('good', `+${coins} 🪙`, [{ label: 'Voir mes étoiles ⭐', fn: () => S.finish(errors, [2, 5]) }]);
        return;
      }
      errors++; boardErrors++; stepErrors++;
      p.stats.wrong++; save();
      sfx.oops();
      S.setMood('cheerup');
      btn.classList.remove('shake'); void btn.offsetWidth; btn.classList.add('shake');
      if (stepErrors >= 2) {
        want.btn.classList.add('is-hint');
        S.say(`Regarde : <b>${written(want.h, want.m)}</b>, c'est la plus tôt de celles qui restent. Touche-la ! 🌱`);
      } else {
        S.say(`<b>${pick(AGAIN)}</b><br>${board.clocks
          ? 'Cherche l\'heure la plus tôt parmi celles qui restent. Regarde d\'abord la <span class="tag tag--h">petite aiguille orange</span> !'
          : 'Cherche l\'heure la plus tôt parmi celles qui restent : compare d\'abord les <b>heures</b>, puis les <b>minutes</b>.'}`);
      }
    }
  }

  S.progress(0);
  startBoard();
}
