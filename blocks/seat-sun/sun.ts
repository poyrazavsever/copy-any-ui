/*
 * The journey as numbers: where the track points at each minute, where the sun stands, what lies on
 * either side, and from those three, which seats are in the light.
 *
 * Coach space: +x is the direction of travel, -y is the left side of the train. One metre is 124 units.
 */

export const START = 15 * 60 + 10;
export const LENGTH = 180;
export const METRE = 124;

export const SEAT = { long: 84, wide: 62 };
export const COACH = { long: 1240, wide: 336, wall: 11 };

export type Land = "sea" | "meadow" | "pines" | "town" | "wheat" | "lake" | "tunnel";

export const stations = [
  { at: 0, name: "Marrow Quay" },
  { at: 44, name: "Tern Sands" },
  { at: 101, name: "Hollin Bridge" },
  { at: 142, name: "Low Wicken" },
  { at: 180, name: "Castle Aldery" },
];

export const stretches: { from: number; left: Land; right: Land }[] = [
  { from: -30, left: "town", right: "town" },
  { from: 4, left: "sea", right: "meadow" },
  { from: 43, left: "town", right: "meadow" },
  { from: 47, left: "meadow", right: "pines" },
  { from: 60, left: "tunnel", right: "tunnel" },
  { from: 68, left: "wheat", right: "meadow" },
  { from: 86, left: "pines", right: "pines" },
  { from: 97, left: "town", right: "town" },
  { from: 105, left: "meadow", right: "lake" },
  { from: 141, left: "pines", right: "wheat" },
  { from: 156, left: "wheat", right: "meadow" },
  { from: 175, left: "town", right: "town" },
];

export const stretchAt = (t: number) => {
  let i = stretches.length - 1;
  while (i > 0 && stretches[i].from > t) i--;
  return stretches[i];
};

const bends = [
  [0, 335],
  [35, 345],
  [50, 380],
  [62, 430],
  [75, 455],
  [100, 460],
  [112, 510],
  [122, 545],
  [145, 555],
  [158, 610],
  [180, 660],
];

/** Compass heading of the track in degrees, eased between the bends. */
export function heading(t: number) {
  const c = Math.min(LENGTH, Math.max(0, t));
  let i = 0;
  while (i < bends.length - 2 && bends[i + 1][0] < c) i++;
  const [a, from] = bends[i];
  const [b, to] = bends[i + 1];
  const f = (c - a) / (b - a);
  return from + (to - from) * f * f * (3 - 2 * f);
}

const RAD = Math.PI / 180;

/** The sun over 47 degrees north on 21 September. */
export function sunAt(t: number) {
  const hour = ((START + t) / 60 - 13.2) * 15 * RAD;
  const lat = 47 * RAD;
  const dec = 0.5 * RAD;
  const alt = Math.asin(
    Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(hour),
  );
  const az =
    Math.PI +
    Math.atan2(Math.sin(hour), Math.cos(hour) * Math.sin(lat) - Math.tan(dec) * Math.cos(lat));
  const rel = az - heading(t) * RAD;
  return { alt, az, x: Math.cos(rel), y: Math.sin(rel) };
}

/** 1 in the open, less behind trees, 0 in the tunnel. */
export function clearness(t: number) {
  const s = stretchAt(t);
  if (s.left === "tunnel") return 0;
  return (sunAt(t).y < 0 ? s.left : s.right) === "pines" ? 0.22 : 1;
}

/* ---------- the coach ---------- */

export type Seat = {
  id: string;
  row: number;
  col: number;
  x: number;
  y: number;
  back: boolean;
  table: boolean;
  window: boolean;
  taken: boolean;
};

const taken = new Set("1B 2A 2D 3C 4A 4B 5C 6D 7B 7C 8D 9A 10B 10C".split(" "));
const rowX: number[] = [];
export const tables: number[] = [];
{
  let x = 91;
  for (let r = 1; r <= 10; r++) {
    rowX.push(x);
    if (r === 4 || r === 8) {
      tables.push(x + SEAT.long / 2 + 45);
      x += SEAT.long + 90;
    } else x += r === 5 || r === 9 ? SEAT.long + 6 : 106;
  }
}
export const rows = rowX;
const colY = [42, 108, 228, 294];

export const seats: Seat[] = colY.flatMap((y, col) =>
  rowX.map((x, i) => {
    const row = i + 1;
    const id = `${row}${"ABCD"[col]}`;
    return {
      id,
      row,
      col,
      x,
      y,
      back: row === 5 || row === 9,
      table: row === 4 || row === 5 || row === 8 || row === 9,
      window: col === 0 || col === 3,
      taken: taken.has(id),
    };
  }),
);

export const windows = Array.from({ length: 11 }, (_, i) => ({
  a: 24 + i * 109.6,
  b: 24 + i * 109.6 + 96,
}));

const SILL = 0.6;
const TOP = 1.3;

/** How far a window's light has moved when it lands on something `z` metres above the floor. */
export function reach(t: number, z: number) {
  const s = sunAt(t);
  const k = METRE / Math.tan(s.alt);
  const near = Math.max(0, SILL - z) * k;
  const far = (TOP - z) * k;
  return { s, near: [-s.x * near, -s.y * near], far: [-s.x * far, -s.y * far] };
}

function lit(seat: Seat, t: number) {
  if (clearness(t) < 0.5) return false;
  const { s, near, far } = reach(t, 0.55);
  const wall = s.y < 0 ? 0 : COACH.wide;
  let hits = 0;
  for (const dx of [-24, 0, 24])
    for (const dy of [-16, 0, 16]) {
      const across = seat.y + dy - wall;
      if (Math.abs(across) < Math.abs(near[1]) || Math.abs(across) > Math.abs(far[1])) continue;
      const x = seat.x + dx - (across / far[1]) * far[0];
      if (windows.some((w) => x > w.a && x < w.b)) hits++;
    }
  return hits >= 4;
}

/** Minute by minute, with flickers shorter than four minutes smoothed out. */
function diaryOf(seat: Seat) {
  const m = Array.from({ length: LENGTH }, (_, t) => lit(seat, t + 0.5));
  for (const value of [false, true])
    for (let i = 0; i < LENGTH; ) {
      let j = i;
      while (j < LENGTH && m[j] === m[i]) j++;
      if (m[i] === value && j - i < 4 && i > 0 && j < LENGTH) m.fill(!value, i, j);
      i = j;
    }
  return m;
}

export type Spell = { from: number; to: number; text: string };

const views: Record<Land, string> = {
  sea: "low over the sea",
  meadow: "across the meadows",
  pines: "between the pines",
  town: "over the rooftops",
  wheat: "across the wheat",
  lake: "off the lake",
  tunnel: "",
};

export const book = new Map(
  seats.map((seat) => {
    const minutes = diaryOf(seat);
    const upTo = [0];
    for (const on of minutes) upTo.push(upTo[upTo.length - 1] + (on ? 1 : 0));
    const spells: Spell[] = [];
    for (let i = 0; i < LENGTH; i++) {
      if (!minutes[i] || (i > 0 && minutes[i - 1])) continue;
      let j = i;
      while (j < LENGTH && minutes[j]) j++;
      const mid = (i + j) / 2;
      const s = sunAt(mid);
      const land = s.y < 0 ? stretchAt(mid).left : stretchAt(mid).right;
      const side = s.y < 0 !== seat.back ? "left" : "right";
      spells.push({ from: i, to: j, text: `From your ${side}, ${views[land]}` });
    }
    return [seat.id, { minutes, upTo, spells, total: upTo[LENGTH] }];
  }),
);

export const clock = (t: number) => {
  const m = Math.round(START + t);
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
};

export const span = (m: number) =>
  m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}`;

/** The track seen on a map: north is up, one step a minute. */
export const route = (() => {
  const pts = [[0, 0]];
  for (let t = 0; t < LENGTH; t++) {
    const h = heading(t + 0.5) * RAD;
    const [x, y] = pts[t];
    pts.push([x + Math.sin(h), y - Math.cos(h)]);
  }
  return pts;
})();
