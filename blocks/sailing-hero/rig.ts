/**
 * A small sailing boat in three dimensions, projected to SVG paths.
 * Lengths are metres: a runs forward, b to starboard, c up from the water.
 * She sails to the right and a little towards us, so heeling shows.
 */

type Point = [number, number, number];
type Flat = [number, number];

const scale = 20;
const rad = Math.PI / 180;
const yaw = { c: Math.cos(32 * rad), s: Math.sin(32 * rad) };
const eye = { c: Math.cos(7 * rad), s: Math.sin(7 * rad) };
const sun: Point = [-0.56, 0.66, 0.5];

const steps = (n: number) => Array.from({ length: n + 1 }, (_, i) => i / n);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mixPoint = (p: Point, q: Point, t: number): Point => [
  mix(p[0], q[0], t),
  mix(p[1], q[1], t),
  mix(p[2], q[2], t),
];
const text = ([x, y]: Flat) => `${x.toFixed(1)} ${y.toFixed(1)}`;
const line = (points: Flat[]) => `M${points.map(text).join("L")}`;
const shape = (points: Flat[]) => `${line(points)}Z`;

/** Half the beam, t from stern (0) to bow (1). */
const beam = (t: number) =>
  1.45 * (t < 0.4 ? 1 - 0.3 * ((0.4 - t) / 0.4) ** 2 : 1 - ((t - 0.4) / 0.6) ** 2.3);
const sheer = (t: number) => 0.98 + 0.55 * (Math.max(0, t - 0.3) / 0.7) ** 2;
const keel = (t: number) => 0.28 - 0.85 * Math.sin(Math.PI * Math.min(1, t * 0.92 + 0.04)) ** 0.7;

/** A point on the topsides: d is 0 at the deck edge and 1 at the bottom. */
function side(t: number, d: number, hand: 1 | -1): Point {
  const c = mix(sheer(t), keel(t), d);
  const drop = sheer(t) - c;
  const bow = Math.max(0, (t - 0.72) / 0.28) ** 2 * drop * 0.85;
  const stern = Math.max(0, (0.2 - t) / 0.2) * drop * 0.9;
  return [-5 + 10 * t - bow + stern, hand * beam(t) * Math.sqrt(1 - d ** 2.6), c];
}

export type Frame = ReturnType<typeof drawBoat>;

/**
 * wind: -1 (hard from the right) to 1 (hard from the left). heel: degrees, to the right.
 * flap: a small number that shakes the slack sail.
 */
export function drawBoat(wind: number, heel: number, flap = 0) {
  const ch = Math.cos(heel * rad);
  const sh = Math.sin(heel * rad);
  const world = ([a, b, c]: Point): Point => {
    const b2 = b * ch - c * sh;
    const c2 = b * sh + c * ch;
    return [a * yaw.c - b2 * yaw.s, c2, a * yaw.s + b2 * yaw.c];
  };
  const project = (p: Point): Flat => {
    const [x, y, z] = world(p);
    return [x * scale, (z * eye.s - y * eye.c) * scale];
  };

  // hull: walk down each station until the water
  const stations = steps(22);
  const edge = stations.map((t) => project(side(t, 0, 1)));
  const farEdge = stations.map((t) => project(side(t, 0, -1)));
  const stripe = stations.map((t) => project(side(t, 0.13, 1)));
  const water = stations.map((t) => {
    let above = side(t, 0, 1);
    for (const d of steps(12)) {
      const here = side(t, d, 1);
      const high = world(above)[1];
      const low = world(here)[1];
      if (low <= 0 && high > 0) return project(mixPoint(above, here, high / (high - low)));
      above = here;
    }
    return project(above);
  });

  // cabin
  const roof = (a: number, b: number): Flat => project([a, b, 1.62]);
  const foot = (a: number, b: number): Flat => project([a, b, 1.02]);
  const cabinTop = shape([roof(-1.3, 0.8), roof(2, 0.5), roof(2, -0.5), roof(-1.3, -0.8)]);
  const cabinSide = shape([roof(-1.3, 0.8), roof(2, 0.5), foot(2.4, 0.55), foot(-1.3, 0.9)]);
  const cabinFront = shape([roof(2, 0.5), roof(2, -0.5), foot(2.4, -0.55), foot(2.4, 0.55)]);
  const cabinGlass = shape([
    project([-0.9, 0.82, 1.47]),
    project([1.6, 0.58, 1.47]),
    project([1.75, 0.6, 1.26]),
    project([-0.9, 0.86, 1.26]),
  ]);

  // sails: a chord that swings to leeward, with a belly
  const pull = Math.tanh(wind * 3);
  const belly = pull * (0.05 + 0.19 * Math.abs(wind)) + flap * 0.05;
  const sail = (luff: (t: number) => Point, leech: (t: number) => Point, shake: number) => {
    const at = (u: number, t: number): Point => {
      const p = luff(t);
      const q = leech(t);
      const da = q[0] - p[0];
      const db = q[1] - p[1];
      const deep = (belly + shake * Math.sin(t * 7)) * 5.2 * u * (1 - u) * (1.35 - 0.7 * u);
      // the normal of the chord, pointing to port when the wind is from the left
      return [p[0] + da * u - db * deep, p[1] + db * u + da * deep, mix(p[2], q[2], u)];
    };
    const flat = (u: number, t: number) => project(at(u, t));
    const tall = steps(14);
    const wide = steps(8);
    const shade = (u: number) => {
      const o = world(at(u, 0.35));
      const e = world(at(u + 0.02, 0.35));
      const f = world(at(u, 0.37));
      const p = [e[0] - o[0], e[1] - o[1], e[2] - o[2]];
      const q = [f[0] - o[0], f[1] - o[1], f[2] - o[2]];
      const n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
      const size = Math.hypot(n[0], n[1], n[2]) * (n[2] < 0 ? -1 : 1) || 1;
      const light = (n[0] * sun[0] + n[1] * sun[1] + n[2] * sun[2]) / size;
      // cloth lets some light through, so the far side never goes dark
      const glow = Math.min(1, Math.max(0, light > 0 ? 0.12 + light * 1.05 : 0.12 - light * 0.5));
      return `rgb(${Math.round(mix(150, 255, glow))} ${Math.round(mix(184, 255, glow))} ${Math.round(mix(212, 255, glow))})`;
    };
    return {
      outline: shape([
        ...tall.map((t) => flat(0, t)),
        ...[...tall].reverse().map((t) => flat(1, t)),
        ...[...wide].reverse().map((u) => flat(u, 0)),
      ]),
      seams: [0.17, 0.34, 0.51, 0.68, 0.84].map((t) => line(wide.map((u) => flat(u, t)))).join(""),
      from: flat(0, 0.35),
      to: flat(1, 0.35),
      shades: [0.02, 0.25, 0.5, 0.75, 0.96].map(shade),
    };
  };

  const swing = pull * 15 * rad;
  const main = sail(
    (t) => [0.5, 0, 2.75 + t * 11.05],
    (t) => {
      const chord = 4.7 * (1 - t) + 0.16 + 0.55 * Math.sin(Math.PI * t) ** 1.2;
      const turn = swing * (1 + 0.5 * t);
      return [0.5 - chord * Math.cos(turn), -chord * Math.sin(turn), 2.7 + t * 11.1];
    },
    flap * 0.04,
  );
  const tack: Point = [4.7, 0, 1.65];
  const head: Point = [0.8, 0, 12.1];
  const clew: Point = [4.7 - 4.9 * Math.cos(swing), -4.9 * Math.sin(swing), 2.15];
  const jib = sail(
    (t) => mixPoint(tack, head, t),
    (t) => {
      const p = mixPoint(clew, head, t);
      return [p[0] + 0.3 * Math.sin(Math.PI * t), p[1], p[2]];
    },
    flap * 0.06,
  );

  const truck = project([0.6, 0, 14.3]);
  const fly = 24 * (0.35 + 0.65 * Math.abs(wind)) * (wind < 0 ? -1 : 1);
  const droop = 9 * (1 - Math.abs(wind)) + flap * 5;

  return {
    deck: shape([...edge, ...[...farEdge].reverse()]),
    well: shape([
      project([-4, 0.55, 1]),
      project([-1.3, 0.72, 1]),
      project([-1.3, -0.72, 1]),
      project([-4, -0.55, 1]),
    ]),
    topsides: shape([...edge, ...[...water].reverse()]),
    stripe: shape([...edge, ...[...stripe].reverse()]),
    water: line(water),
    cabinTop,
    cabinSide,
    cabinFront,
    cabinGlass,
    mast: line([project([0.6, 0, 1.3]), truck]),
    boom: line([
      project([0.55, 0, 2.6]),
      project([0.5 - 4.9 * Math.cos(swing), -4.9 * Math.sin(swing), 2.55]),
    ]),
    stays:
      line([truck, project([-4.8, 0, 1])]) +
      line([project([0.6, 0, 11]), project([0.5, 1.4, 1])]) +
      line([head, tack].map(project)),
    body: line([project([-3.7, 0.45, 1]), project([-3.6, 0.4, 1.5])]),
    face: project([-3.5, 0.4, 1.98]),
    flag: shape([
      truck,
      [truck[0] + fly, truck[1] + 4 + droop],
      [truck[0] + fly * 0.04, truck[1] + 9],
    ]),
    main,
    jib,
  };
}
