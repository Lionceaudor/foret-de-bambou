// Noël sur l'accueil, du 1er au 25 décembre : guirlande, neige, bonnet de Mahana, dodos avant Noël.
// (Une musique « Vive le vent » a été essayée puis retirée à la demande d'Alexandre.)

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
