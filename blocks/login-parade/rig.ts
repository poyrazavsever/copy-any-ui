/*
 * The bones. A pose is worked out from how far somebody has walked, never from the clock,
 * so a planted foot stays on its spot of the ground at any speed.
 * The ground is y = 0, up is negative, everybody faces right.
 */

export type Mood = {
  /** Distance walked. */
  far: number;
  /** 0 standing, 1 walking. */
  go: number;
  /** 1 the head faces right, -1 left. */
  turn: number;
  /** Head tilt in degrees, negative is up. */
  tilt: number;
  hide: number;
  cheer: number;
  /** Height above the ground while jumping. */
  hop: number;
  trip: number;
  /** Seconds, only for breathing, tails and leaves. */
  time: number;
};

export type Pose = Record<string, string>;
export type Point = { x: number; y: number };

export const CALM: Mood = {
  far: 0,
  go: 1,
  turn: 1,
  tilt: 0,
  hide: 0,
  cheer: 0,
  hop: 0,
  trip: 0,
  time: 0,
};

export const n = (v: number) => (Math.round(v * 100) / 100).toString();
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const blend = (a: Point, b: Point, t: number) => ({
  x: mix(a.x, b.x, t),
  y: mix(a.y, b.y, t),
});
export const wave = (v: number) => Math.sin(v * Math.PI * 2);

/** Two bones from a to b. `side` 1 folds backwards like an elbow, -1 forwards like a knee. */
export function bones(a: Point, b: Point, l1: number, l2: number, side: number) {
  const long = Math.hypot(b.x - a.x, b.y - a.y) || 0.01;
  const d = Math.min(Math.max(long, Math.abs(l1 - l2) + 0.5), l1 + l2 - 0.05);
  const base = Math.atan2(b.y - a.y, b.x - a.x);
  const at = base + side * Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d));
  const joint = { x: a.x + l1 * Math.cos(at), y: a.y + l1 * Math.sin(at) };
  const end = { x: a.x + d * Math.cos(base), y: a.y + d * Math.sin(base) };
  return {
    joint,
    end,
    d: `M${n(a.x)} ${n(a.y)}L${n(joint.x)} ${n(joint.y)}L${n(end.x)} ${n(end.y)}`,
  };
}

const STANCE = 0.6;

/** Where one foot is: planted and gliding back under the body, then lifted and swung ahead. */
export function step(phase: number, reach: number, lift: number) {
  const p = ((phase % 1) + 1) % 1;
  let x: number;
  let y = 0;
  let pitch = 0;
  if (p < STANCE) {
    const u = p / STANCE;
    x = reach / 2 - reach * u;
    if (u < 0.14) pitch = -20 * (1 - u / 0.14);
    if (u > 0.68) pitch = 44 * ((u - 0.68) / 0.32) ** 1.5;
  } else {
    const u = (p - STANCE) / (1 - STANCE);
    x = mix(-reach / 2, reach / 2, u * u * (3 - 2 * u));
    y = -lift * Math.sin(Math.PI * u);
    pitch = 44 * (1 - u) ** 2 - 20 * u * u;
  }
  // The shoe rolls over its ball or its heel.
  const r = (pitch * Math.PI) / 180;
  const pivot = pitch > 0 ? 12 : -7;
  const ax = -pivot;
  return {
    pitch,
    x: x + pivot + ax * Math.cos(r) + 10 * Math.sin(r),
    y: y + ax * Math.sin(r) - 10 * Math.cos(r),
  };
}

export const HIP = -99;
const SHOULDER = { x: 1, y: -153 };
const FACE = { x: 4, y: -187 };
export const REACH = 60;

type Hold = { near?: Point; far?: Point; tilt?: number };

/** Legs, arms and head of anybody on two feet. */
export function person(m: Mood, hold: Hold = {}): Pose & { knees: string } {
  const phase = m.far / (REACH / STANCE);
  const jump = m.hop > 0 ? Math.min(1, m.hop / 14) : 0;
  const bob =
    m.go * 2.6 * Math.cos(phase * Math.PI * 4) + m.trip * 9 + (1 - m.go) * 0.7 * wave(m.time / 3.4);
  const hip = { x: 0, y: HIP + 1.4 + bob - m.hop };
  const out: Pose = {};
  const knees: number[] = [];

  for (const [name, shift, rest] of [
    ["N", 0, -8],
    ["F", 0.5, 8],
  ] as const) {
    const w = step(phase + shift, REACH, 13);
    const reachOut = name === "N" ? 34 * m.trip : -14 * m.trip;
    const x = mix(rest, w.x, m.go) + reachOut + jump * (name === "N" ? -7 : 5);
    const y = mix(-10, w.y, m.go) - m.hop + jump * 5;
    const pitch = w.pitch * m.go + jump * 32 + (name === "F" ? 40 * m.trip : 0);
    const leg = bones(hip, { x, y: y - (name === "F" ? 7 * m.trip : 0) }, 46.5, 46.5, -1);
    out[`leg${name}`] = leg.d;
    out[`shoe${name}`] = `translate(${n(leg.end.x)} ${n(leg.end.y)})rotate(${n(pitch)})`;
    knees.push(leg.joint.x);
  }

  const lean = m.go * 2.5 + m.trip * 27;
  out.body = `translate(0 ${n(bob - m.hop)})rotate(${n(lean)} 0 ${HIP})`;

  for (const [name, dir] of [
    ["N", -1],
    ["F", 1],
  ] as const) {
    const swing = dir * m.go * 0.52 * Math.cos(phase * Math.PI * 2) + 0.08;
    const fixed = name === "N" ? hold.near : hold.far;
    const hang = { x: SHOULDER.x + 52 * Math.sin(swing), y: SHOULDER.y + 52 * Math.cos(swing) };
    let hand = fixed
      ? { x: fixed.x, y: fixed.y + m.go * 1.3 * Math.sin(phase * Math.PI * 4) }
      : hang;
    if (!fixed) {
      hand = blend(
        hand,
        { x: FACE.x + m.turn * 12 + (name === "F" ? 3 : 0), y: FACE.y - 2 },
        m.hide,
      );
      hand = blend(hand, { x: SHOULDER.x + dir * -37, y: SHOULDER.y - 38 }, m.cheer);
      hand = blend(hand, { x: SHOULDER.x + 44, y: SHOULDER.y + 6 + dir * 12 }, m.trip);
    }
    const arm = bones(SHOULDER, hand, 27, 27, 1);
    out[`arm${name}`] = arm.d;
    out[`hand${name}`] = `translate(${n(arm.end.x)} ${n(arm.end.y)})`;
  }

  // Turning is a quick flip, like a paper figure.
  const flip = Math.abs(m.turn) < 0.12 ? 0.12 * Math.sign(m.turn || 1) : m.turn;
  const nod =
    m.tilt +
    m.hide * 10 -
    m.cheer * 14 +
    m.go * 1.6 * Math.sin(phase * Math.PI * 4 + 0.8) -
    m.trip * 12;
  out.head = `translate(${FACE.x} ${FACE.y})rotate(${n(nod * Math.sign(flip))} 0 16)scale(${n(flip)} 1)`;
  const pop = m.trip * 22 + jump * 7;
  out.hat = `translate(${n(-m.trip * 4)} ${n(-pop)})rotate(${n(-m.trip * 16)})`;
  return Object.assign(out, { knees: knees.join() }) as Pose & { knees: string };
}
