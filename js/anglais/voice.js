// Prononciation des mots anglais : voix anglaise (britannique de préférence) de l'appareil.
// Aucune connexion nécessaire une fois la voix installée sur le téléphone.
import { isVoiceOff } from '../store.js';

const synth = globalThis.speechSynthesis;
let voice = null;

function pickVoice() {
  if (!synth) return null;
  const all = synth.getVoices();
  const gb = all.filter((v) => /^en[-_]GB/i.test(v.lang));
  const pool = gb.length ? gb : all.filter((v) => /^en/i.test(v.lang));
  // Les voix « Google », « Natural », « Enhanced »… sont bien plus agréables
  const score = (v) => (/google|natural|enhanced|premium|neural/i.test(v.name) ? 2 : 0) + (/female|libby|sonia|serena|kate|martha|stephanie|fiona/i.test(v.name) ? 1 : 0);
  return pool.sort((a, b) => score(b) - score(a))[0] || null;
}

if (synth) {
  voice = pickVoice();
  synth.addEventListener?.('voiceschanged', () => { voice = pickVoice(); });
}

export const canSpeak = () => !!synth;
export const hasEnglishVoice = () => !!(voice || pickVoice());

// Lecture automatique coupée si la voix anglaise est coupée dans les options ; un appui sur 🔊 (manual) lit toujours
export function speak(text, { manual = false, queue = false } = {}) {
  if (!synth || (!manual && isVoiceOff())) return;
  if (!queue) synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-GB';
  voice = voice || pickVoice();
  if (voice) u.voice = voice;
  u.rate = 0.8;
  synth.speak(u);
}

export const sayBtn = (text, cls = '') =>
  `<button class="say ${cls}" data-say="${text.replace(/"/g, '&quot;')}" aria-label="Écouter">🔊</button>`;

// Branche tous les boutons 🔊 d'un écran
export function bindSay(root) {
  root.querySelectorAll('[data-say]').forEach((b) => b.addEventListener('click', (e) => {
    e.stopPropagation();
    speak(b.dataset.say, { manual: true });
    b.classList.remove('is-talking'); void b.offsetWidth; b.classList.add('is-talking');
  }));
}
