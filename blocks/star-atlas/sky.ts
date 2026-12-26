import { raw } from "./stars";

// The map is a stereographic projection seen from below: the pole is the centre, south points down,
// east is left. One unit is the radius of the celestial equator.
export const LAT = 52;
export const RAD = Math.PI / 180;
export const DAYS = 365;
/** The page opens on 14 January at eight in the evening and rolls on to ten. */
export const START = 13 + 20 / 24;
/** Edge of the map: the southernmost declination that ever clears the horizon. */
export const EDGE = Math.tan(((90 + (90 - LAT)) / 2) * RAD);
const north = Math.tan((LAT / 2) * RAD);
/** The horizon is a true circle on this map, touching the edge in the south. */
export const HORIZON = { r: (EDGE + north) / 2, y: (EDGE - north) / 2 };

export type Star = {
  x: number;
  y: number;
  ra: number;
  dec: number;
  mag: number;
  code: string;
  name?: string;
};
export type Figure = {
  code: string;
  name: string;
  weight: number;
  fact?: string;
  ra: number;
  dec: number;
  /** Line segments as pairs of points, with their running start and the total length. */
  lines: { a: Star; b: Star; at: number; len: number }[];
  length: number;
};

const mod = (v: number, n: number) => ((v % n) + n) % n;

/** Position at sidereal time zero, so turning the map is one rotation. */
export function place(ra: number, dec: number) {
  const r = Math.tan(((90 - dec) / 2) * RAD);
  return { x: -r * Math.sin(ra * RAD), y: r * Math.cos(ra * RAD) };
}

const index = new Map<string, Star>();
for (const [code, , , list] of raw) {
  for (const entry of list.split(", ")) {
    const [id, h, m, d, mag, name] = entry.split(" ");
    const ra = (Number(h) + Number(m) / 60) * 15;
    const dec = Number(d);
    index.set(`${id}.${code}`, {
      ...place(ra, dec),
      ra,
      dec,
      mag: Number(mag),
      code,
      name: name?.slice(1, -1),
    });
  }
}
export const stars = [...index.values()].sort((a, b) => b.mag - a.mag);

export const figures: Figure[] = raw
  .filter((r) => r[4])
  .map(([code, name, weight, list, path, fact]) => {
    const lines: Figure["lines"] = [];
    let length = 0;
    for (const run of path.split(" / ")) {
      const ids = run.split(" ").map((i) => index.get(i.includes(".") ? i : `${i}.${code}`));
      for (let i = 1; i < ids.length; i++) {
        const a = ids[i - 1];
        const b = ids[i];
        if (!a || !b) continue;
        const len = Math.hypot(a.x - b.x, a.y - b.y);
        lines.push({ a, b, at: length, len });
        length += len;
      }
    }
    // Centre of the figure, averaged on the sphere.
    let cx = 0;
    let cy = 0;
    let cz = 0;
    for (const entry of list.split(", ")) {
      const s = index.get(`${entry.split(" ")[0]}.${code}`);
      if (!s) continue;
      cx += Math.cos(s.dec * RAD) * Math.cos(s.ra * RAD);
      cy += Math.cos(s.dec * RAD) * Math.sin(s.ra * RAD);
      cz += Math.sin(s.dec * RAD);
    }
    const ra = mod(Math.atan2(cy, cx) / RAD, 360);
    const dec = Math.atan2(cz, Math.hypot(cx, cy)) / RAD;
    return { code, name, weight, fact, ra, dec, lines, length };
  });

/**
 * Local sidereal time in degrees. t counts days from 1 January, midnight, mean local time.
 * drift moves on by nights at the same hour: the sky then turns by one degree a night, not a full turn.
 */
export const sidereal = (t: number, drift = 0) => mod(99.6 + 360.9856 * t + 0.9856 * drift, 360);

/** Height above the horizon and compass direction, both in degrees. */
export function where(ra: number, dec: number, lst: number) {
  const h = (lst - ra) * RAD;
  const d = dec * RAD;
  const p = LAT * RAD;
  const sin = Math.sin(d) * Math.sin(p) + Math.cos(d) * Math.cos(p) * Math.cos(h);
  const alt = Math.asin(sin) / RAD;
  const az = mod(
    Math.atan2(
      -Math.sin(h) * Math.cos(d),
      Math.sin(d) * Math.cos(p) - Math.cos(d) * Math.sin(p) * Math.cos(h),
    ) / RAD,
    360,
  );
  return { alt, az };
}

/** Low precision place of the sun: good to a fraction of a degree. */
export function sun(t: number, drift = 0) {
  const d = t + drift;
  const g = (356.6 + 0.9856 * d) * RAD;
  const l = (279.6 + 0.9856 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD;
  const e = 23.44 * RAD;
  const ra = mod(Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)) / RAD, 360);
  const dec = Math.asin(Math.sin(e) * Math.sin(l)) / RAD;
  return { ra, dec, ...where(ra, dec, sidereal(t, drift)) };
}

/** Lines of equal galactic latitude: the engraved ribbon of the Milky Way. */
export const milky = [-9, -6, -3, 0, 3, 6, 9].map((b) => {
  const pts: { x: number; y: number; dec: number }[] = [];
  for (let l = 0; l <= 360; l += 3) {
    // The ribbon narrows and swells a little, as the real one does.
    const lat = b * (0.8 + 0.45 * Math.cos((l - 10) * RAD)) * RAD;
    const a = (122.932 - l) * RAD;
    const gd = 27.128 * RAD;
    const sd = Math.sin(lat) * Math.sin(gd) + Math.cos(lat) * Math.cos(gd) * Math.cos(a);
    const ra =
      192.859 +
      Math.atan2(
        Math.cos(lat) * Math.sin(a),
        Math.sin(lat) * Math.cos(gd) - Math.cos(lat) * Math.sin(gd) * Math.cos(a),
      ) /
        RAD;
    const dec = Math.asin(sd) / RAD;
    pts.push({ ...place(ra, Math.max(dec, -60)), dec });
  }
  return pts;
});

/** The sun's yearly path is also a circle here: through the two solstice points. */
const s1 = Math.tan((90 - 23.44) * 0.5 * RAD);
const s2 = Math.tan((90 + 23.44) * 0.5 * RAD);
export const ecliptic = { r: (s1 + s2) / 2, x: (s2 - s1) / 2 };

/** Circle of equal height above the horizon. */
export function almucantar(alt: number) {
  const top = Math.tan(((90 - LAT - (90 - alt)) / 2) * RAD);
  const low = Math.tan(((90 - LAT + (90 - alt)) / 2) * RAD);
  return { r: (low - top) / 2, y: (low + top) / 2 };
}

export const months = [
  ["January", 31],
  ["February", 28],
  ["March", 31],
  ["April", 30],
  ["May", 31],
  ["June", 30],
  ["July", 31],
  ["August", 31],
  ["September", 30],
  ["October", 31],
  ["November", 30],
  ["December", 31],
] as const;

export function date(t: number) {
  // Half a minute of rounding, so 21:59:59.9 never shows.
  const u = mod(t + 0.5 / 1440, DAYS);
  let day = Math.floor(u);
  const min = Math.floor((u - day) * 1440);
  let m = 0;
  while (day >= months[m][1]) day -= months[m++][1];
  const two = (n: number) => String(n).padStart(2, "0");
  return {
    day: day + 1,
    month: months[m][0],
    time: `${two(Math.floor(min / 60))}:${two(min % 60)}`,
    minutes: min,
    index: Math.floor(u),
  };
}

const compass = [
  "north",
  "north-east",
  "east",
  "south-east",
  "south",
  "south-west",
  "west",
  "north-west",
];

/** The figure worth looking at: high up, near the middle of the view, and a good story. */
export function pick(lst: number, last?: string) {
  let best = figures[0];
  let top = -9;
  for (const f of figures) {
    if (!f.weight) continue;
    const p = where(f.ra, f.dec, lst);
    if (p.alt < 14) continue;
    const h = mod(lst - f.ra + 180, 360) - 180;
    const score = f.weight - Math.abs(h) / 34 + (f.code === last ? 0.2 : 0);
    if (score > top) {
      top = score;
      best = f;
    }
  }
  return best;
}

export function stand(f: Figure, t: number) {
  const { alt, az } = where(f.ra, f.dec, sidereal(t));
  const side = compass[Math.round(az / 45) % 8];
  if (alt < 0) return `${f.name} is below the horizon.`;
  if (alt > 72) return `${f.name} is almost overhead.`;
  if (alt < 24) return `${f.name} is low in the ${side}.`;
  if (side === "south") return `${f.name} stands in the south.`;
  return `${f.name} is ${az < 180 ? "climbing" : "sinking"} in the ${side}.`;
}

/** Next moment the sun is six degrees down, when the first stars show. */
export function firstStars(t: number) {
  for (let m = 0; m < 1440; m += 5) {
    if (sun(t + m / 1440).alt < -6) return date(t + m / 1440).time;
  }
  return "dusk";
}
