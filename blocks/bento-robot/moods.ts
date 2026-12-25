import type { Pose } from "./robot-gl";

/** The four faces: half width and height of an eye, its bend and its slant. */
export const moods = {
  calm: { name: "Calm", wide: 0.04, tall: 0.082, bend: 0, slant: 0 },
  happy: { name: "Happy", wide: 0.078, tall: 0.019, bend: 9, slant: 0 },
  sleepy: { name: "Sleepy", wide: 0.074, tall: 0.013, bend: -4.5, slant: 0 },
  cross: { name: "Cross", wide: 0.072, tall: 0.026, bend: 0, slant: 0.42 },
} as const;
export type Mood = keyof typeof moods;
export const order = Object.keys(moods) as Mood[];

/** Eyes that listen are round. */
export const round = { wide: 0.062, tall: 0.062, bend: 0, slant: 0 };

export const rest: Pose = {
  yaw: 0,
  pitch: 0,
  roll: 0,
  lean: 0,
  ...{ wide: moods.calm.wide, tall: moods.calm.tall, bend: 0, slant: 0 },
  lookX: 0,
  lookY: 0,
  voice: 0,
  handle: 0,
  day: 1,
  glow: 0.35,
};

type Eye = Pick<Pose, "wide" | "tall" | "bend" | "slant">;

/** The same eye as in the shader, as an outline for the big flat face. `side` is -1 or 1. */
export function outline({ wide, tall, bend, slant }: Eye, side: number, scale: number) {
  const r = Math.min(wide, Math.max(0.006, tall));
  const w = wide - r;
  const h = Math.max(0.006, tall) - r;
  const a = side * slant;
  let d = "";
  // Four round corners with a straight run in between, cut fine enough to bend.
  for (let i = 0; i < 64; i++) {
    const corner = Math.floor(i / 16);
    const t = (i % 16) / 15;
    const from = corner * 90;
    const turn = ((from + (t < 0.6 ? (t / 0.6) * 90 : 90)) * Math.PI) / 180;
    const cx = corner === 0 || corner === 3 ? w : -w;
    const cy = corner < 2 ? h : -h;
    const next = corner === 0 ? [-w, h] : corner === 1 ? [-w, -h] : corner === 2 ? [w, -h] : [w, h];
    const go = t < 0.6 ? 0 : (t - 0.6) / 0.4;
    const x = cx + (next[0] - cx) * go + Math.cos(turn) * r;
    let y = cy + (next[1] - cy) * go + Math.sin(turn) * r;
    y += -bend * x * x + bend * wide * wide * 0.5;
    const px = x * Math.cos(a) - y * Math.sin(a);
    const py = x * Math.sin(a) + y * Math.cos(a);
    d += `${i ? "L" : "M"}${(px * scale).toFixed(2)} ${(-py * scale).toFixed(2)}`;
  }
  return `${d}Z`;
}
