// Stockage de la progression (localStorage).
// Prévu pour brancher plus tard une synchro (NAS) via setSyncAdapter().

const KEY = 'foret-bambou-v1';

const defaultState = () => ({ version: 1, profiles: [], currentId: null, muted: false });

let state = load();
let syncAdapter = null;

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    return raw ? { ...defaultState(), ...raw } : defaultState();
  } catch {
    return defaultState();
  }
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

export function newProfile(name, avatar) {
  const p = {
    id: uid(),
    name: name.trim().slice(0, 20),
    avatar,
    coins: 0,
    levels: {},          // { idNiveau: { stars, plays } }
    badges: [],          // ids des badges gagnés
    owned: ['feuille'],  // accessoires de Mahana achetés
    wearing: 'feuille',
    stats: { correct: 0, wrong: 0, recovered: 0, videos: 0, rounds: 0, perfect: 0, seconds: 0 },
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

export function levelStars(p, levelId) { return p.levels[levelId]?.stars || 0; }

export function totalStars(p) {
  return Object.values(p.levels).reduce((s, l) => s + (l.stars || 0), 0);
}
