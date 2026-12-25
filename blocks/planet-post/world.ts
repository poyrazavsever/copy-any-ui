/*
 * The planet and the rules. Angles are in degrees around the planet, heights in pixels on a planet
 * with a radius of 300; the drawing scales both to the screen.
 */

export const RADIUS = 300;
export const ROUND = 60;

export type Kind = 0 | 1 | 2;
export const kindNames = ["heart", "star", "moon"] as const;

export type Thing = { at: number; type: string; size?: number };
export type House = { at: number; box: number; kind: Kind; shape: 0 | 1 | 2 };

export const houses: House[] = [
  { at: 17, box: 28.5, kind: 0, shape: 0 },
  { at: 62, box: 74, kind: 1, shape: 1 },
  { at: 106, box: 118, kind: 2, shape: 2 },
  { at: 152, box: 164, kind: 0, shape: 1 },
  { at: 198, box: 210, kind: 1, shape: 0 },
  { at: 243, box: 255, kind: 2, shape: 1 },
  { at: 288, box: 300, kind: 1, shape: 2 },
  { at: 330, box: 342, kind: 2, shape: 0 },
];

export const ponds = [
  { at: 43, half: 7 },
  { at: 135, half: 6 },
  { at: 226, half: 7.5 },
  { at: 315, half: 6 },
];

export const flock = [91, 181, 272, 351.5];

export const plants: Thing[] = [
  { at: 32, type: "pine", size: 1 },
  { at: 35.5, type: "pine", size: 0.7 },
  { at: 52, type: "round", size: 0.75 },
  { at: 85, type: "mill" },
  { at: 96, type: "bush" },
  { at: 126, type: "pine", size: 1.1 },
  { at: 143.5, type: "round", size: 0.8 },
  { at: 172, type: "poplar", size: 1 },
  { at: 176, type: "poplar", size: 0.78 },
  { at: 186, type: "round", size: 1.1 },
  { at: 189.5, type: "bush" },
  { at: 217, type: "poplar", size: 0.95 },
  { at: 235.5, type: "pine", size: 0.85 },
  { at: 264, type: "round", size: 1 },
  { at: 268, type: "round", size: 0.7 },
  { at: 278, type: "bush" },
  { at: 306, type: "pine", size: 0.95 },
  { at: 323.5, type: "bush" },
  { at: 348.5, type: "round", size: 0.8 },
];

export const flowers = [
  8, 11, 32, 56, 70, 80, 93, 100, 122, 148, 160, 176, 193, 205, 215, 239, 250,
];

/** The short way round from b to a, between -180 and 180. */
export const apart = (a: number, b: number) => ((((a - b) % 360) + 540) % 360) - 180;

export type Letter = {
  kind: Kind;
  from: number;
  to: number;
  h0: number;
  h1: number;
  t: number;
  time: number;
  box: number;
  back: boolean;
  landed: number;
};

export type Speck = {
  a: number;
  h: number;
  va: number;
  vh: number;
  life: number;
  full: number;
  look: "dust" | "drop" | "sign" | "wool";
  kind: Kind;
  size: number;
};

export type World = {
  at: number;
  speed: number;
  h: number;
  vh: number;
  hold: boolean;
  buffer: number;
  ground: number;
  swim: boolean;
  squash: number;
  stride: number;
  flap: number;
  toss: number;
  cool: number;
  kind: Kind;
  fresh: number;
  clock: number;
  time: number;
  count: number;
  letters: Letter[];
  specks: Speck[];
  boxes: { bump: number; wrong: number; lit: boolean }[];
  sheep: { h: number; vh: number; rest: number }[];
};

export const newWorld = (): World => ({
  at: 1,
  speed: 0,
  h: 0,
  vh: 0,
  hold: false,
  buffer: 0,
  ground: 0,
  swim: false,
  squash: 0,
  stride: 0.9,
  flap: 0,
  toss: 0,
  cool: 0,
  kind: 0,
  fresh: 1,
  clock: 0,
  time: 0,
  count: 0,
  letters: [],
  specks: [],
  boxes: houses.map(() => ({ bump: 0, wrong: 0, lit: false })),
  sheep: flock.map(() => ({ h: 0, vh: 0, rest: 0 })),
});

/** How far she can throw, in degrees ahead of her and behind her. */
export const AHEAD: [number, number] = [13, 33];
export const BEHIND: [number, number] = [-29, -9];
/** What a letter in the wrong box costs, in seconds of daylight. */
const WRONG = 2;

/** The box a letter would reach if it were thrown now, or -1. */
export function boxInReach(w: World, dir: 1 | -1) {
  const [lo, hi] = dir > 0 ? AHEAD : BEHIND;
  let best = -1;
  let near = 99;
  houses.forEach((b, i) => {
    const d = apart(b.box, w.at);
    if (d > lo && d < hi && Math.abs(d) < near) {
      near = Math.abs(d);
      best = i;
    }
  });
  return best;
}

export function burst(
  w: World,
  look: Speck["look"],
  a: number,
  h: number,
  n: number,
  kind: Kind = 0,
) {
  for (let i = 0; i < n; i++) {
    const u = n > 1 ? i / (n - 1) - 0.5 : 0;
    const r = Math.random();
    const wild = { dust: 9, drop: 26, sign: 24, wool: 16 }[look];
    const up = { dust: 40, drop: 260, sign: 250, wool: 190 }[look];
    const life = { dust: 0.4, drop: 0.7, sign: 1, wool: 0.8 }[look] * (0.75 + r * 0.5);
    w.specks.push({
      a: a + u * 3,
      h,
      va: u * wild,
      vh: up * (0.55 + r * 0.6),
      life,
      full: life,
      look,
      kind,
      size: 0.7 + Math.random() * 0.6,
    });
  }
}

export function throwLetter(w: World, dir: 1 | -1) {
  if (w.cool > 0 || w.swim) return;
  const box = boxInReach(w, dir);
  const to = box >= 0 ? w.at + apart(houses[box].box, w.at) : w.at + (dir > 0 ? 30 : -20);
  const far = Math.abs(to - w.at);
  w.letters.push({
    kind: w.kind,
    from: w.at + dir * 3,
    to,
    h0: w.h + 62,
    h1: box >= 0 ? 40 : 3,
    t: 0,
    time: 0.34 + far * 0.007,
    box,
    back: false,
    landed: 0,
  });
  w.toss = dir;
  w.cool = 0.42;
  w.fresh = 0;
}

/** The next letter is for somebody who lives a little further on. */
function nextKind(w: World): Kind {
  const soon = houses.filter((b) => {
    const d = apart(b.box, w.at);
    return d > 55 && d < 190;
  });
  return soon[Math.floor(Math.random() * soon.length)]?.kind ?? 0;
}

const RISE = 550;
const PULL = 1750;

export function advance(w: World, dt: number, playing: boolean) {
  w.clock += dt;
  w.cool = Math.max(0, w.cool - dt);
  w.toss += (0 - w.toss) * Math.min(1, dt * 9);
  if (w.cool < 0.2) w.fresh = Math.min(1, w.fresh + dt * 6);
  w.buffer = Math.max(0, w.buffer - dt);

  const pond = ponds.find((p) => Math.abs(apart(p.at, w.at)) < p.half);
  const wet = !!pond && w.h <= 0;
  if (wet && !w.swim) {
    burst(w, "drop", w.at + 1, 4, 14);
    w.squash = -0.2;
  }
  w.swim = wet;

  // Running speed grows with the round, water and sheep slow her down.
  const full = playing ? 31 + (w.time / ROUND) * 12 : 0;
  const goal = w.swim ? 8 : full;
  w.speed += (goal - w.speed) * Math.min(1, dt * (w.swim ? 9 : 4.5));
  w.at += w.speed * dt;

  // Jump: forgiving at the edge, higher the longer you hold, and holding on the way down glides.
  w.ground = w.h <= 0 ? 0.09 : Math.max(0, w.ground - dt);
  if (playing && w.buffer > 0 && w.ground > 0) {
    w.vh = RISE * (w.swim ? 0.86 : 1);
    w.h = Math.max(w.h, 0.1);
    w.buffer = w.ground = 0;
    w.squash = 0.24;
    if (!w.swim) burst(w, "dust", w.at - 1.5, 4, 5);
    w.swim = false;
  }
  if (w.h > 0) {
    const pull = w.vh > 0 ? (w.hold ? PULL * 0.86 : PULL * 1.75) : PULL;
    w.vh -= pull * dt;
    const glide = w.hold && w.vh < -120;
    if (glide) w.vh += (-120 - w.vh) * Math.min(1, dt * 16);
    w.flap += ((glide ? 1 : w.vh > 0 ? 0.55 : 0.3) - w.flap) * Math.min(1, dt * 14);
    w.h += w.vh * dt;
    if (w.h <= 0) {
      w.squash = Math.max(-0.3, w.vh / 2200);
      w.h = w.vh = 0;
      if (!ponds.some((p) => Math.abs(apart(p.at, w.at)) < p.half)) burst(w, "dust", w.at, 3, 6);
    }
  } else w.flap += (0 - w.flap) * Math.min(1, dt * 14);
  w.squash += (0 - w.squash) * Math.min(1, dt * 11);
  w.stride += w.speed * dt * (w.swim ? 0.5 : 0.42);

  w.sheep.forEach((o, i) => {
    o.rest = Math.max(0, o.rest - dt);
    if (o.h > 0 || o.vh > 0) {
      o.vh -= 1500 * dt;
      o.h = Math.max(0, o.h + o.vh * dt);
      if (o.h === 0) o.vh = 0;
    }
    if (playing && !o.rest && Math.abs(apart(flock[i], w.at + 2)) < 4 && w.h < 30) {
      o.rest = 1.6;
      o.vh = 420;
      w.speed = -38;
      w.cool = 0.9;
      w.squash = -0.18;
      burst(w, "wool", flock[i], 30, 7);
    }
  });

  let score = 0;
  for (const l of w.letters) {
    if (l.landed) {
      l.landed += dt;
      continue;
    }
    l.t += dt / l.time;
    if (l.t < 1) continue;
    l.t = 1;
    l.landed = dt;
    if (l.box < 0) continue;
    const box = w.boxes[l.box];
    if (houses[l.box].kind === l.kind) {
      l.landed = 9;
      box.bump = 1;
      box.lit = true;
      score++;
      burst(w, "sign", l.to, 48, 9, l.kind);
    } else {
      // Not for them: the box hands it back to the road.
      box.wrong = 1;
      w.time += WRONG;
      Object.assign(l, { from: l.to, to: l.to + 7, h0: 40, h1: 3, t: 0, time: 0.4, box: -1 });
      l.landed = 0;
    }
  }
  if (score) {
    w.count += score;
    w.kind = nextKind(w);
  }
  w.letters = w.letters.filter((l) => l.landed < 2.2);
  for (const b of w.boxes) {
    b.bump = Math.max(0, b.bump - dt * 1.7);
    b.wrong = Math.max(0, b.wrong - dt * 2);
  }
  for (const p of w.specks) {
    p.life -= dt;
    p.a += p.va * dt;
    p.va *= 1 - dt * 1.6;
    p.vh -= (p.look === "dust" ? 60 : p.look === "sign" ? 420 : 900) * dt;
    p.h = Math.max(1, p.h + p.vh * dt);
  }
  w.specks = w.specks.filter((p) => p.life > 0);
  if (playing) w.time = Math.min(ROUND, w.time + dt);
}
