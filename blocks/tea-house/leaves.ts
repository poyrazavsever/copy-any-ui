import type { Tea } from "./teas";
import type { Water } from "./water";

/** A repeatable stream of numbers from 0 to 1, so every visit begins with the same cup. */
export const dice = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

export type Leaf = {
  x: number;
  y: number;
  turn: number;
  spin: number;
  size: number;
  /** When it opens and sinks, as a part of the right time. */
  late: number;
  bend: number;
  open: number;
  rest: number;
  face: number;
};

export function makeLeaves(count: number, water: Water, seed: number, round = false): Leaf[] {
  const roll = dice(seed);
  return Array.from({ length: count }, (_, i) => {
    const away = Math.sqrt(roll()) * 0.42;
    const way = roll() * Math.PI * 2;
    return {
      x: round
        ? water.w * (0.5 + Math.cos(way) * away)
        : water.w * (0.1 + (0.8 * (i + 0.2 + roll() * 0.6)) / count),
      y: round ? water.h * (0.5 + Math.sin(way) * away) : 3 + roll() * 5,
      turn: round ? roll() * 6.28 : (roll() - 0.5) * 0.9,
      spin: 0,
      size: 0.72 + roll() * 0.6,
      late: 0.08 + 0.6 * (((i * 7) % count) / count),
      bend: (roll() - 0.5) * 1.5,
      open: 0,
      rest: water.h - 2.4 - roll() * 7,
      face: 0.55 + roll() * 0.45,
    };
  });
}

/** Leaves float, drink, open, let go of the surface and settle. Stirring lifts them again. */
export function moveLeaves(leaves: Leaf[], water: Water, dt: number, part: number, round: boolean) {
  for (const l of leaves) {
    const ripe = Math.min(1, Math.max(0, (part - l.late * 0.8) / 0.55));
    l.open += (ripe - l.open) * Math.min(1, dt * 1.4);
    const [u, v] = water.flow(l.x, l.y);
    let fall = 0;
    if (!round) {
      const heavy = part > l.late;
      if (heavy) fall = l.y < l.rest ? 2.6 + l.size * 1.6 : 0;
      else fall = (3 + l.size * 2 - l.y) * 1.5;
    }
    const drag = !round && l.y >= l.rest ? 0.35 : 0.85;
    l.x += u * drag * dt;
    l.y += (v * drag + fall) * dt;
    const flat = !round && l.y > l.rest - 2 ? -Math.sin(l.turn * 2) * 0.35 : 0;
    l.spin += ((u - v) * 0.05 * l.bend + flat - l.spin) * Math.min(1, dt * 2.5);
    l.turn += l.spin * dt;
    if (round) {
      const a = l.x / water.w - 0.5;
      const b = l.y / water.h - 0.5;
      const far = Math.hypot(a, b);
      if (far > 0.4) {
        l.x -= (a / far) * (far - 0.4) * water.w;
        l.y -= (b / far) * (far - 0.4) * water.h;
      }
    } else {
      const wall = 3 + (l.y / water.h) * 5;
      l.x = Math.min(water.w - wall, Math.max(wall, l.x));
      l.y = Math.min(water.h - 1.8, Math.max(2, l.y));
    }
  }
}

/** One leaf, `unit` pixels long at size 1: dry it is a twist, wet it is a leaf with a rib. */
export function drawLeaf(ctx: CanvasRenderingContext2D, l: Leaf, tea: Tea, unit: number) {
  const open = l.open * tea.leaf.opens;
  const long = unit * l.size * (0.62 + 0.38 * open);
  const wide = long * (0.05 + 0.24 * open * l.face);
  const arch = long * l.bend * (0.32 - 0.2 * open);
  const tip = long / 2;
  ctx.save();
  ctx.rotate(l.turn);
  ctx.fillStyle = tea.leaf.dark;
  ctx.beginPath();
  ctx.moveTo(-tip, 0);
  ctx.bezierCurveTo(-tip * 0.5, arch - wide * 1.25, tip * 0.35, arch - wide * 1.1, tip, 0);
  ctx.bezierCurveTo(tip * 0.3, arch + wide * 0.2, -tip * 0.4, arch + wide * 0.2, -tip, 0);
  ctx.fill();
  ctx.fillStyle = tea.leaf.light;
  ctx.beginPath();
  ctx.moveTo(-tip, 0);
  ctx.bezierCurveTo(-tip * 0.5, arch + wide * 1.25, tip * 0.35, arch + wide * 1.1, tip, 0);
  ctx.bezierCurveTo(tip * 0.3, arch, -tip * 0.4, arch, -tip, 0);
  ctx.fill();
  if (open > 0.2) {
    ctx.strokeStyle = tea.leaf.dark;
    ctx.globalAlpha *= 0.55;
    ctx.lineWidth = Math.max(0.6, long * 0.014);
    ctx.beginPath();
    for (const p of [-0.45, -0.1, 0.25]) {
      ctx.moveTo(tip * p, arch * 0.75);
      ctx.lineTo(tip * (p + 0.24), arch * 0.75 + wide * 0.62);
    }
    ctx.stroke();
  }
  ctx.restore();
}
