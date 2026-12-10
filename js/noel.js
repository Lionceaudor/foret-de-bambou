// Noël sur l'accueil, du 1er au 25 décembre : guirlande, neige, bonnet de Mahana, dodos avant Noël
// et « Vive le vent » en boîte à musique (mélodie du domaine public, jouée par le jeu : aucun fichier).
import { isMusicOff } from './store.js';

export function isNoel(d = new Date()) { return d.getMonth() === 11 && d.getDate() <= 25; }

// Nombre de nuits avant le 25 décembre (0 le jour de Noël)
export function dodos(d = new Date()) { return Math.max(0, 25 - d.getDate()); }

export function garlandHTML() {
  const cols = ['#e53935', '#ffd54f', '#42a5f5', '#66bb6a', '#ab47bc'];
  let s = '<svg class="garland" viewBox="0 0 360 34" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4 Q45 26 90 6 Q135 26 180 6 Q225 26 270 6 Q315 26 360 4" stroke="#2e7d32" stroke-width="3" fill="none"/>';
  for (let i = 0; i < 16; i++) {
    const x = 12 + i * 22.5, t = (x % 90) / 90, y = 5 + 76 * t * (1 - t) * 0.95;
    s += `<rect x="${x - 2}" y="${y - 1}" width="4" height="5" fill="#455a64"/>
      <ellipse class="bulb" style="animation-delay:${(i % 3) * 0.5}s" cx="${x}" cy="${y + 9}" rx="5" ry="7.5" fill="${cols[i % 5]}"/>
      <ellipse cx="${x - 1.6}" cy="${y + 6.5}" rx="1.4" ry="2.4" fill="#fff" opacity=".6"/>`;
  }
  return `${s}</svg>`;
}

export const snowHTML = () => '<div class="snow" aria-hidden="true"></div>';

// ---------- Musique ----------
// Refrain de « Vive le vent » (Jingle Bells, J. Pierpont 1857) : [note, durée en temps]
const N = { C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, C6: 1046.5 };
const BAR_A = [['E5', 1], ['E5', 1], ['E5', 2], ['E5', 1], ['E5', 1], ['E5', 2], ['E5', 1], ['G5', 1], ['C5', 1.5], ['D5', 0.5], ['E5', 4],
  ['F5', 1], ['F5', 1], ['F5', 1.5], ['F5', 0.5], ['F5', 1], ['E5', 1], ['E5', 1], ['E5', 0.5], ['E5', 0.5]];
const TUNE = [...BAR_A, ['E5', 1], ['D5', 1], ['D5', 1], ['E5', 1], ['D5', 2], ['G5', 2],
  ...BAR_A, ['G5', 1], ['G5', 1], ['F5', 1], ['D5', 1], ['C5', 4]];
const BEAT = 0.3; // secondes par temps (assez lent, berçant)

let ctx = null, gain = null, timer = null, playing = false;

function bell(freq, t, dur) {
  const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'sine'; o2.type = 'sine';
  o.frequency.value = freq; o2.frequency.value = freq * 2; // harmonique : son de boîte à musique
  const g2 = ctx.createGain(); g2.gain.value = 0.25;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(1, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.5, dur * 1.6));
  o.connect(g); o2.connect(g2).connect(g); g.connect(gain);
  o.start(t); o2.start(t); o.stop(t + dur * 1.6 + 0.6); o2.stop(t + dur * 1.6 + 0.6);
}

function playOnce() {
  let t = ctx.currentTime + 0.1;
  for (const [n, d] of TUNE) { bell(N[n], t, d * BEAT); t += d * BEAT; }
  const total = TUNE.reduce((s, [, d]) => s + d, 0) * BEAT;
  timer = setTimeout(() => { if (playing) playOnce(); }, (total + 3) * 1000); // petite pause avant de recommencer
}

export function startMusic() {
  if (playing || isMusicOff() || !isNoel()) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    gain = ctx.createGain(); gain.gain.value = 0.045; gain.connect(ctx.destination);
    playing = true;
    const go = () => { if (playing && ctx.state === 'running') playOnce(); };
    if (ctx.state === 'running') go();
    else {
      // Le navigateur attend un premier toucher de l'écran avant de jouer du son
      ctx.resume().then(go).catch(() => {});
      const unlock = () => { removeEventListener('pointerdown', unlock); if (playing && ctx.state !== 'running') ctx.resume().then(go); };
      addEventListener('pointerdown', unlock);
    }
  } catch { /* audio indisponible */ }
}

export function stopMusic() {
  playing = false;
  clearTimeout(timer);
  if (gain) { const g = gain; g.gain.setTargetAtTime(0, ctx.currentTime, 0.15); setTimeout(() => g.disconnect(), 800); gain = null; }
}
