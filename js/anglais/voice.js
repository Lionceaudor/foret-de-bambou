// Prononciation des mots : voix anglaise (britannique de préférence) ou française de l'appareil.
// Aucune connexion nécessaire une fois la voix installée sur le téléphone.
import { isVoiceOff } from '../store.js';

const synth = globalThis.speechSynthesis;
const LANGS = { en: 'en-GB', fr: 'fr-FR' };
const voices = {};

function pickVoice(lang = 'en') {
  if (!synth) return null;
  const all = synth.getVoices();
  const best = all.filter((v) => new RegExp(`^${LANGS[lang].replace('-', '[-_]')}`, 'i').test(v.lang));
  const pool = best.length ? best : all.filter((v) => new RegExp(`^${lang}`, 'i').test(v.lang));
  // Les voix « Google », « Natural », « Enhanced »… sont bien plus agréables
  // sur iPhone, la qualité est dans voiceURI (com.apple.voice.premium.fr-FR.Amelie), pas dans le nom
  const score = (v) => (/premium/i.test(v.voiceURI) ? 3 : 0) + (/google|natural|enhanced|premium|neural/i.test(`${v.name} ${v.voiceURI}`) ? 2 : 0) + (/female|libby|sonia|serena|kate|martha|stephanie|fiona/i.test(v.name) ? 1 : 0);
  return pool.sort((a, b) => score(b) - score(a))[0] || null;
}

const refresh = () => { for (const l in LANGS) voices[l] = pickVoice(l); };
if (synth) {
  refresh();
  synth.addEventListener?.('voiceschanged', refresh);
}

export const canSpeak = () => !!synth;
export const hasEnglishVoice = () => !!(voices.en || pickVoice('en'));
export const hasFrenchVoice = () => !!(voices.fr || pickVoice('fr'));
// Texte lisible par la voix : sans balises HTML ni emoji
export const plain = (html) => String(html).replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
  .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '').replace(/\s+/g, ' ').trim();
// Consignes du CP : voix française
export const sayFr = (text, opts = {}) => speak(plain(text), { ...opts, lang: 'fr' });

// Lecture automatique coupée si la voix est coupée dans les options ; un appui sur 🔊 (manual) lit toujours
export function speak(text, { manual = false, queue = false, lang = 'en' } = {}) {
  if (!synth || (!manual && isVoiceOff())) return;
  if (!queue) synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = LANGS[lang];
  voices[lang] = voices[lang] || pickVoice(lang);
  if (voices[lang]) u.voice = voices[lang];
  u.rate = lang === 'fr' ? 0.85 : 0.8;
  synth.speak(u);
}

export const sayBtn = (text, cls = '', lang = 'en') =>
  `<button class="say ${cls}" data-say="${text.replace(/"/g, '&quot;')}" data-lang="${lang}" aria-label="Écouter">🔊</button>`;

// Branche tous les boutons 🔊 d'un écran
export function bindSay(root) {
  root.querySelectorAll('[data-say]').forEach((b) => b.addEventListener('click', (e) => {
    e.stopPropagation();
    speak(b.dataset.say, { manual: true, lang: b.dataset.lang || 'en' });
    b.classList.remove('is-talking'); void b.offsetWidth; b.classList.add('is-talking');
  }));
}
