import { distance, type Shape, way } from "./shapes";

/*
 * The folding is really worked out: a net of points that keep their distance, fall, lie on the present
 * and are led by the four corners. It runs once for a present, in a fraction of a second, and is
 * kept as a row of pictures the slider can go through in both directions.
 */

export const N = 45;
export const COUNT = N * N;
/** Half the diagonal of the cloth: from the middle to a corner. */
export const REACH = 4.3;
export const FRAMES = 84;

const SIDE = REACH * Math.SQRT2;
const STEP = SIDE / (N - 1);
const SUB = 7;
/** When each fold begins and ends, as a share of the whole. */
export const folds = [
  [0, 0.23],
  [0.2, 0.43],
  [0.42, 0.78],
  [0.76, 1],
] as const;

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const ease = (n: number) => {
  const t = clamp(n);
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Place on the flat cloth: a towards the right corner, b towards the front one. */
export const flat = (i: number): [number, number] => {
  const u = (i % N) / (N - 1);
  const v = Math.floor(i / N) / (N - 1);
  return [(u - v) * REACH, (u + v - 1) * REACH];
};

/** A corner on its way over the edge: first round the lower edge, then round the upper one. */
function over(s: Shape, length: number, turn: number, slack: number): [number, number] {
  const angle = turn * Math.PI;
  const loose = 1 - slack * Math.sin(Math.min(Math.PI, angle));
  if (angle < Math.PI / 2) {
    const r = (length - s.half) * loose;
    return [s.half + r * Math.cos(angle), 0.04 + r * Math.sin(angle)];
  }
  const r = (length - s.half) * loose - s.high;
  return [s.half + r * Math.cos(angle), s.high + r * Math.sin(angle) + 0.06];
}

export function* foldRound(s: Shape): Generator<number, Float32Array[]> {
  const p = new Float32Array(COUNT * 3);
  const before = new Float32Array(COUNT * 3);
  const held = new Uint8Array(COUNT);
  const gap = new Float32Array(COUNT);
  /** How much of the smoothing hand each point feels: the strands to the knot stay free. */
  const smooth = new Float32Array(COUNT);
  const place: [number, number][] = [];
  for (let i = 0; i < COUNT; i++) {
    const [a, b] = flat(i);
    place.push([a, b]);
    p[i * 3] = a;
    p[i * 3 + 1] = 0.03;
    p[i * 3 + 2] = b;
    // Later folds lie on top of earlier ones.
    const out = (n: number) => ease((n - s.half - 0.3) / (s.high * 0.8 + 0.4));
    smooth[i] = 1 - ease((Math.abs(a) - s.half - s.high * 0.7) / (s.high * 0.4));
    // The turned-in edges of the sides go below the middle of the sides.
    const turn = Math.abs(a) / (Math.abs(a) + Math.abs(b) + 0.01);
    const low = ease((Math.abs(b) - 0.42) / 0.4);
    gap[i] = s.outline
      ? 0.028 + (0.02 * out(-b) * (1 - turn) + 0.15 * turn) * out(Math.hypot(a, b))
      : 0.028 + 0.03 * out(-b) + out(Math.abs(a)) * (0.105 - 0.075 * low);
  }

  /* Threads: along the weave, across it, and every second point against sharp bends. */
  const from: number[] = [];
  const to: number[] = [];
  const rest: number[] = [];
  const stiff: number[] = [];
  const thread = (a: number, b: number, length: number, k: number) => {
    from.push(a * 3);
    to.push(b * 3);
    rest.push(length);
    stiff.push(k);
  };
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const i = y * N + x;
      if (x + 1 < N) thread(i, i + 1, STEP, 1);
      if (y + 1 < N) thread(i, i + N, STEP, 1);
      if (x + 1 < N && y + 1 < N) {
        thread(i, i + N + 1, STEP * Math.SQRT2, 0.45);
        thread(i + 1, i + N, STEP * Math.SQRT2, 0.45);
      }
      if (x + 2 < N) thread(i, i + 2, STEP * 2, 0.09);
      if (y + 2 < N) thread(i, i + 2 * N, STEP * 2, 0.09);
    }
  const threads = from.length;

  /* Where the two side corners are gathered for the knot, measured from the middle of the cloth. */
  const neck = s.half + s.high + (s.outline && s.id === "bottle" ? 0.24 : s.half + 0.16);
  const necks: [number, number, number][] = [];
  const tips: [number, number, number][] = [];
  const ends: [number, number, number][] = [];
  const hems: [number, number, number][] = [];
  const starts: [number, number, number][] = [];
  place.forEach(([a, b], i) => {
    if (s.id === "bottle" && Math.abs(Math.abs(a) - Math.abs(b)) < STEP * 1.2)
      if (Math.abs(a) + Math.abs(b) > REACH - STEP * 0.5) hems.push([i, a, b]);
    const side = Math.sign(a);
    if (Math.abs(Math.abs(a) - neck) < STEP * 0.36) necks.push([i, side, b]);
    if (REACH - Math.abs(a) < STEP * 1.5) tips.push([i, side, b]);
    if (REACH - Math.abs(b) < STEP * 1.5) ends.push([i, Math.sign(b), a]);
  });

  const lead = (time: number) => {
    held.fill(0);
    const hold = (i: number, x: number, y: number, z: number, k = 1) => {
      const at = i * 3;
      p[at] = mix(p[at], x, k);
      p[at + 1] = mix(p[at + 1], y, k);
      p[at + 2] = mix(p[at + 2], z, k);
      if (k === 1) held[i] = 1;
    };
    const part = (n: number) => (time - folds[n][0]) / (folds[n][1] - folds[n][0]);
    for (const [i, side, across] of ends) {
      const n = side > 0 ? 0 : 1;
      const t = part(n) / 0.86;
      if (t <= 0 || (t > 1.02 && s.id !== "bottle")) continue;
      const own = Math.abs(place[i][1]);
      const [out, up] = over(s, own, ease(t) * s.over, 0.16);
      hold(i, across * 0.9, Math.max(up, 0.04), out * side);
    }
    const lift = ease(part(2));
    if (part(2) <= 0) return;
    const tie = part(3);
    /* Round a tall present the four hems are taken up as well, or they would flop down again. */
    for (const [n, [i, a, b]] of hems.entries()) {
      starts[n] ??= [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]];
      const [x, y, z] = starts[n];
      const far = Math.hypot(a, b);
      const out = 0.62 / far;
      const t = ease(part(2) * 1.1);
      const wide = 1 + 0.5 * Math.sin(t * Math.PI);
      hold(i, mix(x, a * out, t) * wide, mix(y, 2.05, t), mix(z, b * 0.35 * out, t) * wide);
    }
    for (const [i, side, across] of necks) {
      const [out, up] = over(s, neck, lift * 0.955, 0.1);
      const tight = mix(1, 0.15, ease(part(2) * 1.15));
      const pull = ease(tie * 2.2);
      const x = mix(Math.max(out, 0.16), 0.1, pull) * side;
      // The edges are turned in below, so that the outside of the cloth shows.
      const most = (REACH - neck) * 0.45;
      const under = Math.max(0, Math.abs(across) - most);
      const tuck = ease(part(2) * 2);
      const wide = across - 2 * Math.sign(across) * under * tuck;
      const pleat = (Math.cos(across * 9) * 0.03 - under * 0.12) * tuck;
      hold(i, x, mix(up, s.knot, ease((part(2) - 0.55) / 0.45)) + pleat, wide * tight);
    }
    /* The ends fly up while the knot is tied, turn back over their own side and hang as two ears. */
    const ear = REACH - neck;
    for (const [i, side, across] of tips) {
      const [out, up] = over(s, neck, lift * 0.955, 0.1);
      const angle = mix(0, Math.PI * 0.8, ease(part(2)));
      const free = 0.9 * ear;
      const x0 = out + Math.cos(angle) * free;
      const y0 = up + Math.sin(angle) * free;
      const w = ease(tie * 1.25);
      const up1 = s.knot + 0.5 + 0.5 * Math.sin(Math.min(1, Math.max(0, tie)) * Math.PI);
      hold(
        i,
        mix(x0, 0.62 * ear + 0.1, w) * side,
        Math.max(0.04, mix(y0, up1, w)),
        across * 0.8 + 0.34 * side * w,
      );
    }
  };

  const frames = [p.slice()];
  before.set(p);
  const dt = 1 / 60 / SUB;
  const total = 330;
  for (let n = 1; n <= total; n++) {
    for (let sub = 1; sub <= SUB; sub++) {
      for (let i = 0; i < COUNT * 3; i += 3) {
        const [x, y, z] = [p[i], p[i + 1], p[i + 2]];
        p[i] += (x - before[i]) * 0.985;
        p[i + 1] += (y - before[i + 1]) * 0.985 - 14 * dt * dt;
        p[i + 2] += (z - before[i + 2]) * 0.985;
        before[i] = x;
        before[i + 1] = y;
        before[i + 2] = z;
      }
      const time = (n - 1 + sub / SUB) / (total * 0.94);
      const hands = (s.id === "bottle" ? 0.04 : 0.03) * ease((time - 0.5) / 0.2);
      lead(time);
      for (let c = 0; c < threads; c++) {
        const [a, b] = [from[c], to[c]];
        const [dx, dy, dz] = [p[b] - p[a], p[b + 1] - p[a + 1], p[b + 2] - p[a + 2]];
        const far = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
        const [wa, wb] = [held[a / 3] ? 0 : 1, held[b / 3] ? 0 : 1];
        if (!(wa + wb)) continue;
        const k = ((far - rest[c]) / far / (wa + wb)) * stiff[c];
        p[a] += dx * k * wa;
        p[a + 1] += dy * k * wa;
        p[a + 2] += dz * k * wa;
        p[b] -= dx * k * wb;
        p[b + 1] -= dy * k * wb;
        p[b + 2] -= dz * k * wb;
      }
      for (let i = 0; i < COUNT; i++) {
        const at = i * 3;
        let touch = false;
        const far = distance(s, p[at], p[at + 1], p[at + 2]) - gap[i];
        // Hands: once the sides go up, the cloth is smoothed down on the present.
        const move = far < 0 ? -far : far < 1 ? -far * hands * smooth[i] : 0;
        if (move) {
          for (let n = 0; n < 3; n++) p[at + n] += way[n] * move;
          touch = far < 0;
        }
        if (p[at + 1] < gap[i] * 0.6) {
          p[at + 1] = gap[i] * 0.6;
          touch = true;
        }
        if (touch) {
          before[at] = mix(before[at], p[at], 0.35);
          before[at + 1] = mix(before[at + 1], p[at + 1], 0.35);
          before[at + 2] = mix(before[at + 2], p[at + 2], 0.35);
        }
      }
    }
    if (Math.floor((n * (FRAMES - 1)) / total) >= frames.length) frames.push(p.slice());
    if (n % 6 === 0) yield n / total;
  }
  return frames.map(iron);
}

/** Takes the smallest wrinkles out, which are only the grain of the net. */
function iron(p: Float32Array): Float32Array {
  let a = p;
  for (let turn = 0; turn < 2; turn++) {
    const b = a.slice();
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        const i = (y * N + x) * 3;
        const [inX, inY] = [x > 0 && x < N - 1, y > 0 && y < N - 1];
        if (!inX && !inY) continue;
        for (let n = 0; n < 3; n++) {
          const across = inX ? (a[i - 3 + n] + a[i + 3 + n]) / 2 : a[i + n];
          const along = inY ? (a[i - N * 3 + n] + a[i + N * 3 + n]) / 2 : a[i + n];
          b[i + n] = a[i + n] * 0.5 + (across + along) * 0.25;
        }
      }
    a = b;
  }
  return a;
}
