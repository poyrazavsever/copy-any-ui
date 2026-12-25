/* The town: every house is made from its number, so it is the same town every night. Units: 640 high. */

export const GROUND = 640;

export type Line = {
  x1: number;
  x2: number;
  y: number;
  /** Where the cat stands on it and how far it is pressed down there. */
  at: number;
  dip: number;
  speed: number;
  swing: number;
  swingSpeed: number;
};

export type House = {
  n: number;
  x: number;
  w: number;
  roof: number;
  /** The chimney: its middle, half its width and its top. */
  cx: number;
  half: number;
  top: number;
  dip: number;
  dipSpeed: number;
  line?: Line;
  star: { x: number; phase: number; caught: boolean };
};

export const hash = (n: number, k: number) => {
  const v = Math.sin(n * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

export const HOME = 6;

/** Houses are added on the right as the cat gets there. Gaps grow slowly; every fourth has a washing line. */
export function build(count: number, houses: House[] = []) {
  while (houses.length < count) {
    const n = houses.length;
    const prev = houses[n - 1];
    const night = Math.max(0, n - HOME);
    const washing = n > HOME && (night === 2 || night % 4 === 2);
    const grow = Math.min(1, night / 30);
    const gap = washing ? 196 + 40 * grow : 46 + 34 * hash(n, 1) + 52 * grow;
    const x = prev ? prev.x + prev.w + gap : -1500;
    const w = washing ? 150 : 158 + 62 * hash(n, 2);
    const roof = 478 + 48 * hash(n, 3);
    const half = 37 - 6 * grow;
    const cx = x + (washing ? 60 : 62 + (w - 124) * hash(n, 4));
    const top = roof - 52 - 44 * hash(n, 5);
    const h: House = {
      n,
      x,
      w,
      roof,
      cx,
      half,
      top,
      dip: 0,
      dipSpeed: 0,
      star: { x: 0, phase: 0, caught: false },
    };
    if (washing && prev) {
      prev.line = {
        x1: prev.x + prev.w,
        x2: x,
        y: Math.max(prev.roof, roof) + 14,
        at: 0,
        dip: 0,
        speed: 0,
        swing: 0,
        swingSpeed: 0,
      };
    }
    if (prev) prev.star = { x: (prev.cx + cx) / 2 + 20, phase: hash(n, 6), caught: n <= HOME };
    houses.push(h);
  }
  return houses;
}

/** How low a washing line hangs at x. */
export function lineY(l: Line, x: number) {
  const t = (x - l.x1) / (l.x2 - l.x1);
  const sag = 4 * t * (1 - t) * 16;
  if (!l.dip) return l.y + sag;
  const p = (l.at - l.x1) / (l.x2 - l.x1);
  return l.y + sag + l.dip * (t < p ? t / p : (1 - t) / (1 - p));
}

type Ink = { ink: string; paper: string; star: string };

function windows(c: CanvasRenderingContext2D, h: House, col: Ink) {
  const cols = Math.floor((h.w - 30) / 34);
  const left = h.x + (h.w - (cols - 1) * 34) / 2;
  for (let row = 0; row < 7; row++)
    for (let i = 0; i < cols; i++) {
      const r = hash(h.n * 31 + row, i + 9);
      if (r < 0.62) continue;
      const x = left + i * 34 - 7;
      const y = h.roof + 34 + row * 42;
      c.fillStyle = r > 0.95 ? col.star : col.paper;
      c.beginPath();
      if (h.n % 3 === 0) c.roundRect(x, y, 14, 21, [7, 7, 0, 0]);
      else c.rect(x, y, 14, 20);
      c.fill();
      c.fillStyle = col.ink;
      c.fillRect(x + 6.2, y, 1.6, 21);
      c.fillRect(x, y + 9, 14, 1.6);
    }
}

export function drawHouse(c: CanvasRenderingContext2D, h: House, bottom: number, col: Ink) {
  c.fillStyle = col.ink;
  c.fillRect(h.x, h.roof, h.w, bottom - h.roof);
  // Cornice, then whatever people keep on a roof.
  c.fillRect(h.x - 6, h.roof, h.w + 12, 9);
  const kind = h.n % 5;
  const free = h.cx - h.x > h.w / 2 ? h.x + 34 : h.x + h.w - 34;
  c.strokeStyle = col.ink;
  c.lineWidth = 2.4;
  c.beginPath();
  if (kind === 0) {
    c.moveTo(free, h.roof);
    c.lineTo(free, h.roof - 58);
    for (const [y, l] of [
      [-56, 15],
      [-46, 11],
      [-36, 7],
    ]) {
      c.moveTo(free - l, h.roof + y);
      c.lineTo(free + l, h.roof + y);
    }
  } else if (kind === 2) {
    c.moveTo(free - 4, h.roof);
    c.lineTo(free, h.roof - 16);
    c.stroke();
    c.beginPath();
    c.arc(free + 2, h.roof - 24, 14, 0.5, 3.4);
    c.fill();
    c.moveTo(free, h.roof - 22);
    c.lineTo(free + 12, h.roof - 34);
  } else if (kind === 3) {
    // Two flower pots.
    for (const dx of [-9, 11]) {
      c.fillRect(free + dx - 6, h.roof - 11, 12, 11);
      c.moveTo(free + dx, h.roof - 10);
      c.quadraticCurveTo(free + dx - 2, h.roof - 20, free + dx - 8, h.roof - 25);
      c.moveTo(free + dx, h.roof - 10);
      c.quadraticCurveTo(free + dx + 1, h.roof - 22, free + dx + 7, h.roof - 29);
    }
  } else if (kind === 4) {
    c.moveTo(free - 20, h.roof);
    c.lineTo(free - 12, h.roof - 20);
    c.lineTo(free + 20, h.roof - 20);
    c.lineTo(free + 20, h.roof);
    c.fill();
  }
  c.stroke();
  windows(c, h, col);

  // The chimney, sinking a little under a landing.
  const top = h.top + h.dip;
  c.fillStyle = col.ink;
  c.fillRect(h.cx - h.half + 7, top + 6, h.half * 2 - 14, h.roof - top);
  c.beginPath();
  c.roundRect(h.cx - h.half, top, h.half * 2, 12, 3);
  c.fill();
  c.strokeStyle = col.paper;
  c.lineWidth = 1.3;
  c.beginPath();
  const wide = h.half - 7;
  for (let y = top + 24, r = 0; y < h.roof - 6; y += 13, r++) {
    const s = r % 2 ? -1 : 1;
    c.moveTo(h.cx - s * wide * 0.7, y);
    c.lineTo(h.cx - s * wide * 0.15, y);
    if (hash(h.n, r) > 0.4) {
      c.moveTo(h.cx + s * wide * 0.2, y + 6);
      c.lineTo(h.cx + s * wide * 0.62, y + 6);
    }
  }
  c.stroke();
}

const wash = ["shirt", "sock", "sock", "towel", "shirt"] as const;

export function drawLine(c: CanvasRenderingContext2D, l: Line, n: number, col: Ink) {
  c.strokeStyle = col.ink;
  c.lineWidth = 2.4;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(l.x1, l.y);
  for (let i = 1; i <= 24; i++) {
    const x = l.x1 + ((l.x2 - l.x1) * i) / 24;
    c.lineTo(x, lineY(l, x));
  }
  c.stroke();
  const span = l.x2 - l.x1;
  const step = (span - 44) / (wash.length - 1);
  wash.forEach((_, i) => {
    const what = wash[(i + n) % wash.length];
    const x = l.x1 + 22 + step * i;
    c.save();
    c.translate(x, lineY(l, x));
    c.rotate(l.swing * (0.7 + 0.3 * hash(n, i)));
    c.fillStyle = what === "towel" ? col.star : i % 2 ? col.ink : col.paper;
    c.lineWidth = 2.2;
    c.beginPath();
    if (what === "shirt") {
      c.moveTo(-8, 0);
      c.quadraticCurveTo(0, 6, 8, 0);
      c.lineTo(19, 9);
      c.lineTo(13, 17);
      c.lineTo(9, 14);
      c.lineTo(9, 36);
      c.lineTo(-9, 36);
      c.lineTo(-9, 14);
      c.lineTo(-13, 17);
      c.lineTo(-19, 9);
      c.closePath();
    } else if (what === "sock") {
      c.moveTo(-5, 0);
      c.lineTo(5, 0);
      c.lineTo(5, 16);
      c.quadraticCurveTo(15, 18, 13, 25);
      c.lineTo(-1, 25);
      c.quadraticCurveTo(-6, 24, -5, 16);
      c.closePath();
    } else c.rect(-13, 0, 26, 32);
    c.fill();
    c.stroke();
    c.restore();
  });
}

/** One house of a layer further away: a silhouette, some with lit windows. */
export function drawFar(
  c: CanvasRenderingContext2D,
  n: number,
  pitch: number,
  base: number,
  tall: number,
  bottom: number,
  fill: string,
  light: string | null,
  seed: number,
) {
  const w = pitch * (0.72 + 0.42 * hash(n, seed));
  const x = n * pitch + (pitch - w) / 2;
  const y = base - tall * (0.25 + 0.75 * hash(n, seed + 1));
  const kind = Math.floor(hash(n, seed + 2) * 6);
  const mid = x + w / 2;
  c.fillStyle = fill;
  c.fillRect(x, y, w + 1, bottom - y);
  c.beginPath();
  if (kind === 0) {
    // Stepped gable.
    for (let i = 1; i < 4; i++) c.rect(x + (w * i) / 8, y - i * 11, w * (1 - i / 4), 12);
  } else if (kind === 1) {
    c.moveTo(x - 3, y + 1);
    c.lineTo(mid, y - w * 0.42);
    c.lineTo(x + w + 3, y + 1);
  } else if (kind === 2) {
    // A tower with a spire.
    c.rect(mid - w * 0.17, y - 46, w * 0.34, 48);
    c.moveTo(mid - w * 0.21, y - 45);
    c.lineTo(mid, y - 112);
    c.lineTo(mid + w * 0.21, y - 45);
  } else if (kind === 3) {
    // Water tank on legs.
    c.rect(mid - 15, y - 34, 30, 22);
    c.moveTo(mid - 18, y - 33);
    c.lineTo(mid, y - 46);
    c.lineTo(mid + 18, y - 33);
    c.rect(mid - 12, y - 14, 3, 15);
    c.rect(mid + 9, y - 14, 3, 15);
  } else if (kind === 4) {
    c.rect(mid - w * 0.28, y - 9, w * 0.56, 10);
    c.moveTo(mid + w * 0.22, y - 8);
    c.arc(mid, y - 8, w * 0.22, 0, Math.PI, true);
    c.rect(mid - 1.5, y - 22 - w * 0.22, 3, 16);
  } else {
    c.rect(x + w * 0.16, y - 24, 13, 26);
    c.rect(x + w * 0.6, y - 16, 11, 18);
  }
  c.fill();
  if (!light) return;
  c.fillStyle = light;
  const cols = Math.max(2, Math.floor(w / 24));
  for (let r = 0; r < 5; r++)
    for (let i = 0; i < cols; i++)
      if (hash(n * 13 + r, i + seed) > 0.7)
        c.fillRect(x + ((i + 0.5) * w) / cols - 3, y + 18 + r * 24, 6, 9);
}
