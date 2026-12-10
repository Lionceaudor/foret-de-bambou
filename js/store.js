// Stockage de la progression (localStorage).
// Prévu pour brancher plus tard une synchro (NAS) via setSyncAdapter().

const KEY = 'foret-bambou-v1';

const defaultState = () => ({ version: 4, profiles: [], currentId: null, muted: false, voiceOff: false, musicOff: false });

let state = migrate(load());
let syncAdapter = null;

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    return raw ? { ...defaultState(), ...raw } : defaultState();
  } catch {
    return defaultState();
  }
}

// Mises à jour des données déjà enregistrées (la progression est toujours conservée)
function migrate(st) {
  const v = st.version || 1;
  if (v < 2) {
    // v2 (déc. 2026) : pièces remises à 30 pour tous (le bouton Valider pouvait en donner à l'infini),
    // ajout de la couleur du pelage de Mahana
    st.profiles.forEach((p) => {
      p.coins = 30;
      p.fur = p.fur || 'noir';
      if (!p.owned.includes('noir')) p.owned.push('noir');
    });
  }
  if (v < 3) {
    // v3 (déc. 2026) : garde-robe à onglets (un objet porté par onglet), décors, amis de Mahana,
    // jours de jeu ; la voix anglaise se règle à part des bruitages
    const EYES = ['lunettes', 'soleil'];
    st.profiles.forEach((p) => {
      const w = p.wearing || 'feuille';
      p.wear = EYES.includes(w) ? { hat: null, eyes: w, neck: null } : { hat: w, eyes: null, neck: null };
      delete p.wearing;
      p.decor = 'foret';
      if (!p.owned.includes('foret')) p.owned.push('foret');
      p.amis = [];
      p.friend = null;
      p.days = [];
    });
    st.voiceOff = !!st.muted;
  }
  if (v < 4) {
    // v4 : le décor « nuit étoilée » avait le même identifiant que le pelage « bleu nuit » : en l'achetant,
    // on recevait le pelage. Qui possède « nuit » reçoit aussi le décor.
    st.profiles.forEach((p) => { if (p.owned.includes('nuit') && !p.owned.includes('ciel-nuit')) p.owned.push('ciel-nuit'); });
  }
  st.version = 4;
  try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* ignore */ }
  return st;
}

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* stockage plein ou privé */ }
  if (syncAdapter) syncAdapter.push(state).catch(() => {});
}

export function setSyncAdapter(adapter) { syncAdapter = adapter; }

export const getState = () => state;

function uid() {
  if (globalThis.crypto?.randomUUID) return crypto.randomUUID();
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

// Tout ce qui se gagne en jouant (remis à zéro par « Tout effacer »)
const freshProgress = () => ({
  coins: 0,
  levels: {},          // { idNiveau: { stars, plays } }
  badges: [],          // ids des badges gagnés
  owned: ['feuille', 'noir', 'foret'],  // objets de la garde-robe achetés
  wear: { hat: 'feuille', eyes: null, neck: null }, // un objet porté par onglet
  fur: 'noir',
  decor: 'foret',
  amis: [],            // amis de Mahana gagnés
  friend: null,        // l'ami qui accompagne Mahana
  days: [],            // jours où l'enfant a joué (AAAA-MM-JJ)
  stats: { correct: 0, wrong: 0, recovered: 0, videos: 0, rounds: 0, perfect: 0, seconds: 0 },
});

export function resetProgress(p) { Object.assign(p, freshProgress()); save(); }

export function updateProfile(p, name, avatar) { p.name = name.trim().slice(0, 20); p.avatar = avatar; save(); }

export function newProfile(name, avatar) {
  const p = {
    id: uid(),
    name: name.trim().slice(0, 20),
    avatar,
    ...freshProgress(),
    createdAt: Date.now(),
  };
  state.profiles.push(p);
  state.currentId = p.id;
  save();
  return p;
}

export function current() {
  return state.profiles.find((p) => p.id === state.currentId) || null;
}

export function selectProfile(id) { state.currentId = id; save(); }

export function deleteProfile(id) {
  state.profiles = state.profiles.filter((p) => p.id !== id);
  if (state.currentId === id) state.currentId = null;
  save();
}

export function isMuted() { return state.muted; }
export function setMuted(v) { state.muted = v; save(); }
export function isVoiceOff() { return state.voiceOff; }
export function isMusicOff() { return !!state.musicOff; }
export function setMusicOff(v) { state.musicOff = v; save(); }
export function setVoiceOff(v) { state.voiceOff = v; save(); }

// Note le jour de jeu (pour l'ami Vai : jouer 7 jours différents)
export function markDay(p) {
  const d = new Date();
  const day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  p.days = p.days || [];
  if (!p.days.includes(day)) p.days.push(day);
}

export function levelStars(p, levelId) { return p.levels[levelId]?.stars || 0; }

export function totalStars(p) {
  return Object.values(p.levels).reduce((s, l) => s + (l.stars || 0), 0);
}
