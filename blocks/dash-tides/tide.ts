/*
 * The one place where the water is worked out. Six circular motions with the true speeds of the
 * tide; how high each one lifts the water at this harbour is made up. Hours count from `epoch`.
 */

export const epoch = Date.UTC(2027, 2, 15);
export const HOURS = 168;
/** Mean water level above chart datum, in metres. */
export const MEAN = 3.2;
export const TOP = 6.2;

export type Part = {
  id: string;
  name: string;
  /** Hours for one turn. */
  period: number;
  /** Metres. */
  amp: number;
  /** Angle at the epoch, in degrees. */
  phase: number;
};

const mod = (v: number, n: number) => ((v % n) + n) % n;
const rad = Math.PI / 180;

/** Where the moon and the sun stand at the epoch, so that springs follow the full moon. */
const century = (epoch / 86400000 + 2440587.5 - 2451545) / 36525;
const moon = 218.3165 + 481267.8813 * century;
const sun = 280.4661 + 36000.7698 * century;
const near = 83.3535 + 4069.0137 * century;
const lag = { M2: 148, S2: 188, N2: 126, K1: 96, O1: 342, M4: 210 };

export const parts: Part[] = [
  { id: "M2", name: "Moon", period: 12.4206012, amp: 1.5, phase: 2 * (sun - moon) - lag.M2 },
  { id: "S2", name: "Sun", period: 12, amp: 0.55, phase: -lag.S2 },
  {
    id: "N2",
    name: "Moon near",
    period: 12.65834751,
    amp: 0.32,
    phase: 2 * sun - 3 * moon + near - lag.N2,
  },
  { id: "K1", name: "Daily", period: 23.93447213, amp: 0.28, phase: 90 + sun - lag.K1 },
  {
    id: "O1",
    name: "Moon daily",
    period: 25.81933871,
    amp: 0.22,
    phase: 270 + sun - 2 * moon - lag.O1,
  },
  { id: "M4", name: "Shallows", period: 6.2103006, amp: 0.14, phase: 4 * (sun - moon) - lag.M4 },
].map((p) => ({ ...p, phase: mod(p.phase, 360) }));

/** Angle of one wheel in radians. */
export const angle = (p: Part, t: number) => ((360 / p.period) * t + p.phase) * rad;
export const share = (p: Part, t: number) => p.amp * Math.cos(angle(p, t));
export const height = (t: number) => parts.reduce((sum, p) => sum + share(p, t), MEAN);

const slope = (t: number) =>
  parts.reduce((sum, p) => sum - ((2 * Math.PI) / p.period) * p.amp * Math.sin(angle(p, t)), 0);
export const rising = (t: number) => slope(t) > 0;

function crossing(f: (t: number) => number, a: number, b: number) {
  let lo = a;
  let hi = b;
  const up = f(a) > 0;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (f(mid) > 0 === up) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

function crossings(f: (t: number) => number, from: number, to: number) {
  const found: number[] = [];
  const step = 0.2;
  for (let t = from; t < to; t += step) {
    const end = Math.min(t + step, to);
    if (f(t) > 0 !== f(end) > 0) found.push(crossing(f, t, end));
  }
  return found;
}

export type Turn = { t: number; h: number; high: boolean };
export const turns = (from: number, to: number): Turn[] =>
  crossings(slope, from, to).map((t) => ({ t, h: height(t), high: slope(t - 0.05) > 0 }));

export type Span = { from: number; to: number };
/** The times when at least `need` metres of water stand over the datum. */
export function spans(need: number, from: number, to: number): Span[] {
  const edges = [from, ...crossings((t) => height(t) - need, from, to), to];
  return edges
    .slice(1)
    .map((e, i) => ({ from: edges[i], to: e }))
    .filter((e) => height((e.from + e.to) / 2) >= need && e.to - e.from > 0.05);
}

/** Shares in centimetres, rounded so that what is shown adds up to the height that is shown. */
export function sum(t: number) {
  const total = Math.round(height(t) * 100);
  const exact = parts.map((p) => share(p, t) * 100);
  const cm = exact.map(Math.floor);
  let left = total - Math.round(MEAN * 100) - cm.reduce((a, b) => a + b, 0);
  const order = exact.map((v, i) => [v - Math.floor(v), i]).sort((a, b) => b[0] - a[0]);
  for (const [, i] of order) {
    if (left <= 0) break;
    cm[i]++;
    left--;
  }
  return { total, cm };
}

/* ---------- moon, wind, light ---------- */

/** Meeus, short form: how much of the disc is lit, and whether it still grows. */
export function moonAt(t: number) {
  const c = century + t / 24 / 36525;
  const d = 297.8502 + 445267.1115 * c;
  const m = 357.5291 + 35999.0503 * c;
  const n = 134.9634 + 477198.8676 * c;
  const sin = (v: number) => Math.sin(v * rad);
  const i =
    180 -
    mod(d, 360) -
    6.289 * sin(n) +
    2.1 * sin(m) -
    1.274 * sin(2 * d - n) -
    0.658 * sin(2 * d) -
    0.214 * sin(2 * n) -
    0.11 * sin(d);
  return { lit: (1 + Math.cos(i * rad)) / 2, growing: i > 0 };
}

export const windAt = (t: number) => ({
  knots: 12 + 5.5 * Math.sin(t / 11 + 0.6) + 3 * Math.sin(t / 4.3 + 2) + 2 * Math.sin(t / 27),
  /** Degrees it blows from. */
  from: 232 + 34 * Math.sin(t / 19 + 1) + 12 * Math.sin(t / 6),
});

const LIGHT = [6.25, 18.25];

/** The window with the most calm daylight in it. */
export function best(list: Span[]) {
  const score = ({ from, to }: Span) => {
    const day = Math.floor((from + to) / 48) * 24;
    const lit = Math.min(to, day + LIGHT[1]) - Math.max(from, day + LIGHT[0]);
    return Math.max(0, lit) * 2 - windAt((from + to) / 2).knots / 4;
  };
  return list.reduce<Span | undefined>((a, b) => (!a || score(b) > score(a) ? b : a), undefined);
}

/* ---------- harbour ---------- */

/** Top of the sill at the entrance, above datum, and the water wanted under a keel. */
export const SILL = 1.4;
export const SPARE = 0.4;

export type Berth = { name: string; draught: number; bed: number; mast: number; beam: number };
export const berths: Berth[] = [
  { name: "Petrel", draught: 0.6, bed: 2.2, mast: 0, beam: 2 },
  { name: "Wren", draught: 0.9, bed: 1.7, mast: 3.6, beam: 2.2 },
  { name: "Juno", draught: 1.6, bed: 1, mast: 4.6, beam: 3 },
  { name: "Ada", draught: 1.3, bed: 0.2, mast: 0, beam: 3.4 },
  { name: "Tern", draught: 1.9, bed: -0.6, mast: 5, beam: 3.2 },
  { name: "Skua", draught: 2.4, bed: -1.4, mast: 5.4, beam: 3.6 },
];

export const needOf = (draught: number, bed = -9) => draught + SPARE + Math.max(SILL, bed);

/* ---------- words ---------- */

export const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export function clock(t: number) {
  const m = mod(Math.round(t * 60), 1440);
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}
export function lasting(hours: number) {
  const m = Math.round(hours * 60);
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}`;
}
