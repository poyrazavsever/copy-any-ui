import {
  ESCAPE_R,
  FORK,
  HEEL,
  HEEL_R,
  PIN,
  type Point,
  radius,
  stones,
  TAU,
  teeth,
  type Wheel,
} from "./works";

/* Outlines of the parts, each round its own arbor. One unit is a hundredth of the plate radius. */

const polar = (angle: number, r: number): Point => [Math.cos(angle) * r, Math.sin(angle) * r];

export function disc(...rings: number[]) {
  const p = new Path2D();
  for (const r of rings) {
    p.moveTo(r, 0);
    p.arc(0, 0, r, 0, TAU);
  }
  return p;
}

export function line(points: Point[]) {
  const p = new Path2D();
  for (const [i, [x, y]] of points.entries()) i ? p.lineTo(x, y) : p.moveTo(x, y);
  return p;
}

/** Windows between the arms of a wheel, with straight arms of the same width all along. */
function windows(p: Path2D, arms: number, inner: number, outer: number, arm: number) {
  for (let i = 0; i < arms; i++) {
    const [from, to] = [(i * TAU) / arms, ((i + 1) * TAU) / arms];
    const [a, b] = [Math.asin(arm / inner), Math.asin(arm / outer)];
    const soft = Math.min(1.1, (outer - inner) / 4);
    const [c, d] = [soft / outer, soft / inner];
    p.moveTo(...polar(from + a + d, inner));
    p.arc(0, 0, inner, from + a + d, to - a - d);
    p.quadraticCurveTo(...polar(to - a, inner), ...polar(to - a, inner + soft));
    p.lineTo(...polar(to - b, outer - soft));
    p.quadraticCurveTo(...polar(to - b, outer), ...polar(to - b - c, outer));
    p.arc(0, 0, outer, to - b - c, from + b + c, true);
    p.quadraticCurveTo(...polar(from + b, outer), ...polar(from + b, outer - soft));
    p.lineTo(...polar(from + a, inner + soft));
    p.quadraticCurveTo(...polar(from + a, inner), ...polar(from + a + d, inner));
    p.closePath();
  }
}

/** A wheel with rounded watch teeth. The first tooth points along x. Fill it with "evenodd". */
export function gear(wheel: Wheel, arms = 0) {
  const n = teeth[wheel];
  const pitch = radius(wheel);
  const size = (pitch * 2) / n;
  const [top, root, slot] = [pitch + size * 0.85, pitch - size * 1.05, TAU / n];
  const p = new Path2D();
  for (let i = 0; i < n; i++) {
    const a = i * slot;
    if (i) p.lineTo(...polar(a - slot * 0.27, root));
    else p.moveTo(...polar(a - slot * 0.27, root));
    p.lineTo(...polar(a - slot * 0.225, pitch));
    p.quadraticCurveTo(...polar(a - slot * 0.19, top), ...polar(a, top));
    p.quadraticCurveTo(...polar(a + slot * 0.19, top), ...polar(a + slot * 0.225, pitch));
    p.lineTo(...polar(a + slot * 0.27, root));
  }
  p.closePath();
  if (arms) windows(p, arms, pitch * 0.2, root - size * 2.2, Math.max(0.7, pitch * 0.045));
  return p;
}

/** Escape wheel. The locking corner of the first tooth points along x and it turns towards y. */
export function escapeWheel() {
  const p = new Path2D();
  const n = teeth.escape;
  const slot = TAU / n;
  const rim = ESCAPE_R * 0.72;
  for (let i = 0; i < n; i++) {
    const a = i * slot;
    if (i === 0) p.moveTo(...polar(a - slot * 0.98, rim));
    p.quadraticCurveTo(
      ...polar(a - slot * 0.42, rim * 1.03),
      ...polar(a - HEEL * 1.25, HEEL_R * 0.95),
    );
    p.lineTo(...polar(a - HEEL, HEEL_R));
    p.lineTo(...polar(a, ESCAPE_R));
    p.lineTo(...polar(a - slot * 0.1, ESCAPE_R * 0.86));
    p.quadraticCurveTo(...polar(a - slot * 0.12, rim), ...polar(a + slot * 0.02, rim));
  }
  p.closePath();
  windows(p, 4, ESCAPE_R * 0.2, ESCAPE_R * 0.6, 0.75);
  return p;
}

/** Lever, seen from its own arbor: the fork reaches along x to the balance. */
export function lever() {
  const p = new Path2D();
  const fork = FORK - PIN;
  p.moveTo(2.6, -1.5);
  p.quadraticCurveTo(6, -0.75, fork - 5, -0.75);
  p.quadraticCurveTo(fork - 2.6, -0.9, fork - 2, -3);
  p.lineTo(fork + 1.1, -2.7);
  p.lineTo(fork + 0.7, -0.78);
  p.lineTo(fork - 1.2, -0.78);
  p.lineTo(fork - 1.2, 0.78);
  p.lineTo(fork + 0.7, 0.78);
  p.lineTo(fork + 1.1, 2.7);
  p.lineTo(fork - 2, 3);
  p.quadraticCurveTo(fork - 2.6, 0.9, fork - 5, 0.75);
  p.quadraticCurveTo(6, 0.75, 2.6, 1.5);
  // the arm to the exit stone, then the one to the entry stone
  for (const side of [1, -1]) {
    const { lock, off, out } = side > 0 ? stones.exit : stones.entry;
    const seat = ([x, y]: Point, by: number, aside = 0): Point => [
      x + Math.cos(out) * by - Math.sin(out) * aside,
      y + Math.sin(out) * by + Math.cos(out) * aside,
    ];
    const outer = side > 0 ? off : lock;
    const inner = side > 0 ? lock : off;
    const far = side > 0 ? 1 : 1;
    const arm: [Point, Point, Point, Point] = [
      seat(inner, 1.7, side > 0 ? -far : far),
      seat(outer, 1.7, side > 0 ? far : -far),
      seat(outer, 5.4, side > 0 ? far : -far),
      seat(inner, 5.6, side > 0 ? -far : far),
    ];
    if (side > 0) {
      p.quadraticCurveTo(1.6, 4, ...arm[3]);
      p.lineTo(...arm[2]);
      p.lineTo(...arm[1]);
      p.lineTo(...arm[0]);
      p.quadraticCurveTo(-2.4, 3.4, -2.5, 0);
    } else {
      p.quadraticCurveTo(-2.4, -3.4, ...arm[0]);
      p.lineTo(...arm[1]);
      p.lineTo(...arm[2]);
      p.lineTo(...arm[3]);
      p.quadraticCurveTo(1.6, -4, 2.6, -1.5);
    }
  }
  p.closePath();
  return p;
}

export function pallet(which: "entry" | "exit") {
  const { lock, off, out } = stones[which];
  const [x, y] = [Math.cos(out) * 4.6, Math.sin(out) * 4.6];
  const p = line([lock, off, [off[0] + x, off[1] + y], [lock[0] + x, lock[1] + y]]);
  p.closePath();
  return p;
}

/** A coiled spring from its collet to its stud, wound by `twist` at the inner end. */
export function spiral(from: number, to: number, turns: number, end: number, twist = 0) {
  const p = new Path2D();
  const steps = Math.round(turns * 26);
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    const [x, y] = polar(end - (1 - f) * turns * TAU + twist * (1 - f), from + (to - from) * f);
    i ? p.lineTo(x, y) : p.moveTo(x, y);
  }
  return p;
}

/** A tapered hand along x with a ring round the middle. */
export function hand(length: number, tail: number, base: number, tip: number, eye: number) {
  const p = new Path2D();
  p.moveTo(-tail, -base * 0.8);
  p.lineTo(length - tip, -tip);
  p.quadraticCurveTo(length, -tip * 0.6, length, 0);
  p.quadraticCurveTo(length, tip * 0.6, length - tip, tip);
  p.lineTo(-tail, base * 0.8);
  p.quadraticCurveTo(-tail - base, 0, -tail, -base * 0.8);
  p.closePath();
  p.moveTo(eye, 0);
  p.arc(0, 0, eye, 0, TAU);
  return p;
}
