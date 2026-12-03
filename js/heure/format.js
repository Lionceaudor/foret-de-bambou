// Façons de dire et d'écrire l'heure.

export const pad = (n) => String(n).padStart(2, '0');

// « 8 h 45 », « 8 h »
export function written(h, m) {
  return m === 0 ? `${h} h` : `${h} h ${pad(m)}`;
}

const H = (x) => `${x} heure${x > 1 ? 's' : ''}`;

// « 9 heures moins le quart », « 8 heures et demie »… (h de 1 à 12)
export function spoken(h, m) {
  const next = (h % 12) + 1;
  if (m === 0) return H(h);
  if (m === 15) return `${H(h)} et quart`;
  if (m === 30) return `${H(h)} et demie`;
  if (m === 45) return `${H(next)} moins le quart`;
  if (m > 30 && m % 5 === 0) return `${H(next)} moins ${60 - m}`;
  return `${H(h)} ${m}`;
}

export function say(h, m, fmt) {
  return fmt === 'spoken' ? spoken(h, m) : written(h, m);
}

// Ce que pointe la grande aiguille, en mots
export function minuteTarget(m) {
  if (m % 5 === 0) return `sur le <b>${m === 0 ? 12 : m / 5}</b>`;
  const a = Math.floor(m / 5);
  return `<b>${m % 5}</b> petit${m % 5 > 1 ? 's' : ''} trait${m % 5 > 1 ? 's' : ''} après le <b>${a === 0 ? 12 : a}</b>`;
}

export function hourTarget(h, m) {
  if (m === 0) return `sur le <b>${h}</b>`;
  return `entre le <b>${h}</b> et le <b>${(h % 12) + 1}</b>`;
}
