// Confettis « nature » : feuilles, fleurs et pétales.
const COLORS = ['#7cc576', '#4caf50', '#ffd54f', '#ff8a80', '#f8bbd0', '#81d4fa', '#ffb74d', '#ba68c8'];

let canvas, c2d, parts = [], raf = null;

function setup() {
  canvas = document.getElementById('confetti');
  c2d = canvas.getContext('2d');
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    c2d.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  addEventListener('resize', resize);
}

export function confetti({ count = 80, x = innerWidth / 2, y = innerHeight / 3, spread = 1 } = {}) {
  if (!canvas) setup();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) count = Math.min(count, 20);
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = (4 + Math.random() * 8) * spread;
    parts.push({
      x, y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 6,
      r: 5 + Math.random() * 6,
      rot: Math.random() * 6,
      vr: (Math.random() - 0.5) * 0.3,
      color: COLORS[(Math.random() * COLORS.length) | 0],
      shape: Math.random() < 0.5 ? 'leaf' : Math.random() < 0.5 ? 'flower' : 'dot',
      life: 0,
    });
  }
  if (!raf) raf = requestAnimationFrame(step);
}

function draw(p) {
  c2d.save();
  c2d.translate(p.x, p.y);
  c2d.rotate(p.rot);
  c2d.fillStyle = p.color;
  if (p.shape === 'leaf') {
    c2d.beginPath();
    c2d.ellipse(0, 0, p.r, p.r / 2.2, 0, 0, Math.PI * 2);
    c2d.fill();
  } else if (p.shape === 'flower') {
    for (let k = 0; k < 5; k++) {
      c2d.beginPath();
      const a = (k / 5) * Math.PI * 2;
      c2d.arc(Math.cos(a) * p.r * 0.5, Math.sin(a) * p.r * 0.5, p.r * 0.38, 0, Math.PI * 2);
      c2d.fill();
    }
    c2d.fillStyle = '#fff59d';
    c2d.beginPath();
    c2d.arc(0, 0, p.r * 0.3, 0, Math.PI * 2);
    c2d.fill();
  } else {
    c2d.beginPath();
    c2d.arc(0, 0, p.r / 2, 0, Math.PI * 2);
    c2d.fill();
  }
  c2d.restore();
}

function clear() {
  c2d.save();
  c2d.setTransform(1, 0, 0, 1, 0, 0);
  c2d.clearRect(0, 0, canvas.width, canvas.height);
  c2d.restore();
}

function step() {
  clear();
  parts = parts.filter((p) => p.life < 180 && p.y < innerHeight + 40);
  for (const p of parts) {
    p.life++;
    p.vy += 0.25;
    p.vx *= 0.98;
    p.vy *= 0.98;
    p.x += p.vx + Math.sin(p.life / 10) * 0.6;
    p.y += p.vy;
    p.rot += p.vr;
    draw(p);
  }
  raf = parts.length ? requestAnimationFrame(step) : null;
  if (!raf) clear();
}
