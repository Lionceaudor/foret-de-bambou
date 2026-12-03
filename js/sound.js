// Petits sons synthétisés (Web Audio) : aucun fichier à télécharger.
import { isMuted } from './store.js';

let ctx;
function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', vol = 0.18) {
  if (isMuted()) return;
  try {
    const c = ac();
    const t0 = c.currentTime + start;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(c.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  } catch { /* audio indisponible */ }
}

export const sfx = {
  tap: () => tone(520, 0, 0.08, 'triangle', 0.08),
  tick: () => tone(1400, 0, 0.03, 'square', 0.025),
  good: () => { tone(660, 0, 0.15, 'triangle'); tone(880, 0.1, 0.3, 'triangle'); },
  oops: () => { tone(392, 0, 0.18, 'sine', 0.1); tone(349, 0.14, 0.25, 'sine', 0.1); },
  coin: () => { tone(988, 0, 0.08, 'square', 0.05); tone(1319, 0.07, 0.22, 'square', 0.05); },
  win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.11, 0.35, 'triangle', 0.16)),
  star: (i = 0) => tone(784 + i * 196, 0, 0.3, 'triangle', 0.15),
  badge: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * 0.08, 0.4, 'sine', 0.14)),
};
