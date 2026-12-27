import { daylight, sunAt } from "./sun";

/**
 * The meadow in metres, seen from its north edge looking south over the lake:
 * x runs from east (left) to west (right), y from the shore to you.
 */
export const FIELD = { width: 128, depth: 74 };

export interface Tree {
  x: number;
  y: number;
  /** Radius of the crown and height of its middle. */
  r: number;
  h: number;
  pine?: boolean;
  /** Hazel and holly under the big trees: it stops the low sun that would slip under the crowns. */
  bush?: boolean;
}

export const TREES: Tree[] = [
  // The wood along the east side
  { x: 3, y: 9, r: 4.6, h: 9.5 },
  { x: 7.5, y: 17, r: 4, h: 8.4 },
  { x: 1.5, y: 24, r: 5, h: 10.5 },
  { x: 7, y: 31, r: 4.3, h: 9.2 },
  { x: 2, y: 39, r: 4.8, h: 10 },
  { x: 8, y: 45, r: 3.8, h: 8 },
  { x: 2.5, y: 53, r: 5, h: 10.6 },
  { x: 8, y: 61, r: 4.4, h: 9 },
  { x: 2, y: 69, r: 4.8, h: 10 },
  { x: 4, y: 4, r: 3.6, h: 2.8, bush: true },
  { x: 7, y: 11, r: 3.8, h: 3, bush: true },
  { x: 6, y: 20, r: 4, h: 3.2, bush: true },
  { x: 5.5, y: 27, r: 3.8, h: 3, bush: true },
  { x: 6.5, y: 35, r: 4, h: 3.2, bush: true },
  { x: 6, y: 42, r: 3.8, h: 3, bush: true },
  { x: 7, y: 50, r: 4, h: 3.2, bush: true },
  { x: 6.5, y: 57, r: 3.8, h: 3, bush: true },
  { x: 6.5, y: 66, r: 4, h: 3.2, bush: true },
  // Three oaks in the middle
  { x: 50, y: 25, r: 5.2, h: 8.6 },
  { x: 57.5, y: 30.5, r: 4.2, h: 7.4 },
  { x: 73, y: 53, r: 5, h: 8.4 },
  // Alders by the water
  { x: 27, y: 3.5, r: 2.6, h: 5 },
  { x: 65, y: 3, r: 2.4, h: 4.8 },
  { x: 95, y: 3.5, r: 2.8, h: 5.4 },
  // The orchard on the west side
  { x: 100, y: 21, r: 2.7, h: 3.9 },
  { x: 102, y: 33, r: 2.6, h: 3.8 },
  { x: 100.5, y: 46, r: 2.8, h: 4 },
  { x: 102, y: 58, r: 2.7, h: 3.9 },
  // Pines at the west corner
  { x: 122, y: 16, r: 3, h: 9, pine: true },
  { x: 126, y: 25, r: 3.2, h: 10, pine: true },
  { x: 122.5, y: 36, r: 3, h: 9.2, pine: true },
  { x: 126, y: 47, r: 3.2, h: 10.4, pine: true },
  { x: 123, y: 58, r: 3, h: 9, pine: true },
  { x: 126, y: 68, r: 3.2, h: 9.8, pine: true },
];

export type Size = "small" | "medium" | "large";

export interface Pitch {
  id: number;
  x: number;
  y: number;
  w: number;
  d: number;
  size: Size;
  power: boolean;
  lake: boolean;
  /** Pounds a night from Sunday to Thursday, for two people. */
  price: number;
}

const SIZES: Record<Size, { w: number; d: number; price: number; sleeps: number }> = {
  small: { w: 8, d: 7, price: 22, sleeps: 2 },
  medium: { w: 10, d: 8, price: 27, sleeps: 4 },
  large: { w: 12, d: 10, price: 32, sleeps: 6 },
};
export const LAKE_EXTRA = 5;
export const POWER_EXTRA = 4;
export const sleeps = (size: Size) => SIZES[size].sleeps;

const spot = (id: number, x: number, y: number, size: Size, power = false): Pitch => {
  const lake = y < 14;
  const { w, d, price } = SIZES[size];
  const extras = (lake ? LAKE_EXTRA : 0) + (power ? POWER_EXTRA : 0);
  return { id, x, y, w, d, size, power, lake, price: price + extras };
};

export const PITCHES: Pitch[] = [
  spot(1, 17, 11, "small"),
  spot(2, 38, 10.5, "medium"),
  spot(3, 54, 11, "small"),
  spot(4, 78, 10.5, "medium"),
  spot(5, 93, 12.5, "small"),
  spot(6, 110, 11.5, "large"),
  spot(7, 18, 24, "medium"),
  spot(8, 33, 23, "small"),
  spot(9, 67, 22, "small"),
  spot(10, 84, 24, "large", true),
  spot(11, 112, 25, "medium"),
  spot(12, 17, 37.5, "medium"),
  spot(13, 33, 36.5, "large"),
  spot(14, 47, 40, "small"),
  spot(15, 65, 38.5, "medium", true),
  spot(16, 86, 38.5, "medium", true),
  spot(17, 112, 39, "large", true),
  spot(18, 18, 51, "small"),
  spot(19, 32, 53, "medium"),
  spot(20, 55, 53, "large", true),
  spot(21, 88, 53, "large", true),
  spot(22, 112, 53, "small", true),
  spot(23, 24, 66, "large"),
  spot(24, 46, 67, "medium", true),
];

/** The shadow of a round crown on flat grass: an ellipse, metres and degrees. */
export interface Shade {
  x: number;
  y: number;
  long: number;
  wide: number;
  turn: number;
}

export function shadeOf(tree: Tree, day: number, hour: number): Shade | null {
  const { altitude, azimuth } = sunAt(day, hour);
  if (altitude <= 0.5) return null;
  const a = (altitude * Math.PI) / 180;
  const z = (azimuth * Math.PI) / 180;
  const reach = tree.h / Math.tan(a);
  return {
    x: tree.x + Math.sin(z) * reach,
    y: tree.y - Math.cos(z) * reach,
    long: tree.r / Math.sin(a),
    wide: tree.r,
    turn: (Math.atan2(-Math.cos(z), Math.sin(z)) * 180) / Math.PI,
  };
}

/** Share of a pitch that is in the sun, measured at nine points. */
export function sunlit(pitch: Pitch, day: number, hour: number): number {
  const shades = TREES.map((tree) => shadeOf(tree, day, hour));
  if (!shades[0]) return 0;
  let bright = 0;
  for (const i of [-1, 0, 1]) {
    for (const j of [-1, 0, 1]) {
      const x = pitch.x + (i * pitch.w) / 3;
      const y = pitch.y + (j * pitch.d) / 3;
      const dark = shades.some((s) => {
        if (!s) return false;
        const t = (s.turn * Math.PI) / 180;
        const along = (x - s.x) * Math.cos(t) + (y - s.y) * Math.sin(t);
        const across = (y - s.y) * Math.cos(t) - (x - s.x) * Math.sin(t);
        return (along / s.long) ** 2 + (across / s.wide) ** 2 < 1;
      });
      if (!dark) bright++;
    }
  }
  return bright / 9;
}

export interface SunDay {
  /** Stretches of the day with more than half of the pitch in the sun. */
  spans: [number, number][];
  hours: number;
}

const STEP = 0.25;
const memo = new Map<string, SunDay>();

export function sunDay(pitch: Pitch, day: number): SunDay {
  const key = `${pitch.id}-${day}`;
  const known = memo.get(key);
  if (known) return known;
  const [rise, set] = daylight(day);
  const spans: [number, number][] = [];
  let open: number | null = null;
  for (let h = Math.ceil(rise / STEP) * STEP; h <= set; h += STEP) {
    const bright = sunlit(pitch, day, h) > 0.5;
    if (bright && open === null) open = h;
    if (!bright && open !== null) {
      spans.push([open, h]);
      open = null;
    }
  }
  if (open !== null) spans.push([open, Math.floor(set / STEP) * STEP]);
  const result = { spans, hours: spans.reduce((sum, [a, b]) => sum + b - a, 0) };
  memo.set(key, result);
  return result;
}

const within = (day: SunDay, from: number, to: number) =>
  day.spans.reduce((sum, [a, b]) => sum + Math.max(0, Math.min(b, to) - Math.max(a, from)), 0);

/** The sun is on the tent by seven and stays there for most of the next two hours. */
export const isEarly = (day: SunDay) => within(day, 7, 9) >= 1.5 && within(day, 6, 7) >= 0.5;
/** Shade until half past eight, give or take a quarter of an hour. */
export const isLate = (day: SunDay) => within(day, 0, 8.5) <= 0.25;
/** Sun for most of the last two and a half hours before it sets. */
export const isEvening = (day: SunDay, set: number) => within(day, set - 2.5, set) >= 1.75;
