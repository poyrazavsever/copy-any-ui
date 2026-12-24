/** The route, the sun above it, and how long each seat sits in the light. Lengths are in metres. */

export const ROWS = 8;
export const LETTERS = ["A", "B", "C", "D"] as const;
export const COACH = {
  wall: 0.14,
  width: 2.7,
  length: 8.2,
  first: 0.24,
  pitch: 0.96,
  /** Middle of each seat, measured from the left wall as you face forward. */
  lanes: [0.35, 0.89, 1.81, 2.35],
  sill: 0.5,
  top: 1.9,
  /** One window for two rows; the rest of the bay is pillar. */
  bay: 1.92,
  glass: 1.5,
  shift: 0.31,
};

export const stops = [
  { name: "Lisbon", at: 0, lat: 38.768, lon: -9.099 },
  { name: "Santarém", at: 34, lat: 39.24, lon: -8.67 },
  { name: "Entroncamento", at: 52, lat: 39.463, lon: -8.47 },
  { name: "Pombal", at: 86, lat: 39.915, lon: -8.628 },
  { name: "Coimbra", at: 108, lat: 40.225, lon: -8.44 },
  { name: "Aveiro", at: 138, lat: 40.643, lon: -8.641 },
  { name: "Porto", at: 170, lat: 41.149, lon: -8.585 },
];
export const LENGTH = 170;

/** Departures, in minutes after midnight. Taken seats are row and letter. */
export const trains = [
  { leaves: 8 * 60 + 9, taken: ["1D", "2A", "2B", "4C", "5D", "6A", "7C", "7D", "8B"] },
  { leaves: 13 * 60 + 9, taken: ["1A", "1B", "3C", "3D", "4A", "5B", "6D", "8A", "8D"] },
  { leaves: 16 * 60 + 39, taken: ["1C", "2D", "3A", "3B", "5C", "5D", "6B", "7A", "8C"] },
];

export const clock = (minutes: number) => {
  const m = Math.round(minutes);
  return `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

const RAD = Math.PI / 180;

/** Smooth curve through the stops, so the train turns instead of snapping round corners. */
export function where(minute: number, back: boolean) {
  const t = back ? LENGTH - minute : minute;
  let i = 0;
  while (i < stops.length - 2 && t > stops[i + 1].at) i++;
  const p = [Math.max(0, i - 1), i, i + 1, Math.min(stops.length - 1, i + 2)].map((n) => stops[n]);
  const f = Math.min(1, Math.max(0, (t - p[1].at) / (p[2].at - p[1].at)));
  const curve = (k: "lat" | "lon") => {
    const [a, b, c, d] = p.map((q) => q[k]);
    return (
      0.5 *
      (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3)
    );
  };
  return { lat: curve("lat"), lon: curve("lon") };
}

function heading(minute: number, back: boolean) {
  const a = where(Math.max(0, minute - 4), back);
  const b = where(Math.min(LENGTH, minute + 4), back);
  return Math.atan2((b.lon - a.lon) * Math.cos(a.lat * RAD), b.lat - a.lat);
}

/** Direction and height of the sun on 19 September, day 262, with Portuguese summer time. */
function sunAt(lat: number, lon: number, minutes: number) {
  const g = ((2 * Math.PI) / 365) * (262 - 1 + (minutes / 60 - 13) / 24);
  const even =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(g) -
      0.032077 * Math.sin(g) -
      0.014615 * Math.cos(2 * g) -
      0.040849 * Math.sin(2 * g));
  const dec =
    0.006918 -
    0.399912 * Math.cos(g) +
    0.070257 * Math.sin(g) -
    0.006758 * Math.cos(2 * g) +
    0.000907 * Math.sin(2 * g);
  const hour = ((minutes - 60 + even + 4 * lon) / 4 - 180) * RAD;
  const la = lat * RAD;
  const high = Math.asin(
    Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(hour),
  );
  const azimuth =
    Math.PI +
    Math.atan2(Math.sin(hour), Math.cos(hour) * Math.sin(la) - Math.tan(dec) * Math.cos(la));
  return { high, azimuth };
}

export type Sun = {
  /** Towards the sun: forward and right are seen from the carriage. */
  ahead: number;
  right: number;
  high: number;
  azimuth: number;
  heading: number;
};

export function sunOn(minute: number, leaves: number, back: boolean): Sun {
  const { lat, lon } = where(minute, back);
  const { high, azimuth } = sunAt(lat, lon, leaves + minute);
  const h = heading(minute, back);
  return { ahead: Math.cos(azimuth - h), right: Math.sin(azimuth - h), high, azimuth, heading: h };
}

/** Is there glass between this point and the sun, with no seat in the way? */
function lit(x: number, y: number, z: number, sun: Sun) {
  if (sun.high < 0.01) return false;
  const climb = Math.tan(sun.high);
  const wall = sun.right > 0 ? COACH.width : 0;
  const far = (wall - y) / sun.right;
  if (!(far > 0) || far > 40) return false;
  const height = z + far * climb;
  if (height < COACH.sill || height > COACH.top) return false;
  const along = x + far * sun.ahead;
  if (along > COACH.length - 0.14) return false;
  const bay = (((along - COACH.shift) % COACH.bay) + COACH.bay) % COACH.bay;
  if (bay > COACH.glass) return false;
  for (let i = 1; i <= 24; i++) {
    const t = (far * i) / 25;
    const [px, py, pz] = [x + t * sun.ahead, y + t * sun.right, z + t * climb];
    if (pz > 1.16) break;
    const row = Math.floor((px - COACH.first) / COACH.pitch);
    const into = px - COACH.first - row * COACH.pitch;
    if (row < -1 || row >= ROWS || into > 0.22) continue;
    if (COACH.lanes.some((lane) => Math.abs(lane - py) < 0.2 && Math.abs(lane - y) > 0.1))
      return false;
  }
  return true;
}

export type SeatLight = { minutes: number; when: boolean[] };

/** Every seat, every minute: a seat is in the sun when it reaches two of head, chest and lap. */
export function lightPlan(leaves: number, back: boolean) {
  const suns = Array.from({ length: LENGTH }, (_, m) => sunOn(m + 0.5, leaves, back));
  const plan: Record<string, SeatLight> = {};
  for (let row = 0; row < ROWS; row++)
    LETTERS.forEach((letter, lane) => {
      const x = COACH.first + row * COACH.pitch;
      const y = COACH.lanes[lane];
      const when = suns.map(
        (sun) =>
          Number(lit(x + 0.26, y, 1.12, sun)) +
            Number(lit(x + 0.34, y, 0.85, sun)) +
            Number(lit(x + 0.58, y, 0.55, sun)) >=
          2,
      );
      plan[`${row + 1}${letter}`] = { when, minutes: when.filter(Boolean).length };
    });
  return plan;
}
