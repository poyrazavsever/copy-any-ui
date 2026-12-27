/** The evening as data: what hangs where, who stands where, and every cue with its planned time. */

export const barNames = ["moon", "roofs", "kitchen", "boat", "waves", "lanterns"] as const;
export const lampNames = ["amber", "cyan", "rose", "lime"] as const;
export const castNames = ["edda", "pim", "master"] as const;
export type Bar = (typeof barNames)[number];
export type Lamp = (typeof lampNames)[number];
export type Cast = (typeof castNames)[number];
export type Dept = "light" | "sound" | "fly" | "people";
export type Noise = "bell" | "sea" | "horn" | "storm";

/** Heights of a bar in the drawing. Flown out it hangs above the opening, in it is on the picture. */
export const trims: Record<Bar, { out: number; in: number; load: number }> = {
  moon: { out: 46, in: 312, load: 30 },
  roofs: { out: 98, in: 358, load: 92 },
  kitchen: { out: 62, in: 322, load: 104 },
  boat: { out: 78, in: 334, load: 72 },
  waves: { out: 222, in: 478, load: 46 },
  lanterns: { out: 40, in: 302, load: 38 },
};

export type Picture = {
  bars: Record<Bar, 0 | 1>;
  lamps: Record<Lamp, number>;
  cast: Record<Cast, number>;
};

/** Where the wings are: somebody standing here is off. */
export const wings: Record<Cast, number> = { edda: 38, pim: 38, master: 722 };

export type Cue = {
  n: number;
  /** Planned time, in seconds after midnight. */
  at: number;
  name: string;
  /** What each department does. A missing one has nothing to do. */
  calls: Partial<Record<Dept, string>>;
  noise?: Noise;
  bars?: Partial<Record<Bar, 0 | 1>>;
  lamps?: Partial<Record<Lamp, number>>;
  cast?: Partial<Record<Cast, number>>;
};

const at = (time: string) => time.split(":").reduce((sum, part) => sum * 60 + Number(part), 0);

export const cues: Cue[] = [
  {
    n: 1,
    at: at("19:30:00"),
    name: "House to black",
    calls: { light: "House lights out, 6 seconds", sound: "Sea, very low" },
    noise: "sea",
    lamps: { amber: 0, cyan: 0, rose: 0, lime: 0 },
  },
  {
    n: 2,
    at: at("19:31:20"),
    name: "Kitchen, morning",
    calls: { light: "Amber from the left", fly: "Kitchen in", people: "Edda and Pim on" },
    bars: { kitchen: 1 },
    lamps: { amber: 1 },
    cast: { edda: 500, pim: 566 },
  },
  {
    n: 3,
    at: at("19:38:40"),
    name: "The letter",
    calls: { sound: "Bell at the door", people: "Harbour master on" },
    noise: "bell",
    cast: { master: 636 },
  },
  {
    n: 4,
    at: at("19:46:10"),
    name: "Quay at noon",
    calls: { light: "Amber and cyan, full", fly: "Kitchen out, roofs in", people: "Master off" },
    bars: { kitchen: 0, roofs: 1 },
    lamps: { amber: 1, cyan: 0.9 },
    cast: { edda: 250, pim: 316, master: 722 },
  },
  {
    n: 5,
    at: at("19:52:30"),
    name: "Harbour bell",
    calls: { sound: "Bell, three strokes" },
    noise: "bell",
  },
  {
    n: 6,
    at: at("19:58:00"),
    name: "Dusk",
    calls: { light: "Cyan out, rose on the sky", people: "Pim off" },
    lamps: { amber: 0.4, cyan: 0.1, rose: 0.9 },
    cast: { pim: 38 },
  },
  {
    n: 7,
    at: at("20:03:15"),
    name: "Lanterns",
    calls: { light: "Amber up to 70", fly: "Lanterns in", people: "Harbour master on" },
    bars: { lanterns: 1 },
    lamps: { amber: 0.7, cyan: 0.1, rose: 1 },
    cast: { master: 560 },
  },
  {
    n: 8,
    at: at("20:04:30"),
    name: "Out on the water",
    calls: {
      light: "Rose out, cyan from the right",
      sound: "Sea, up",
      fly: "Roofs and lanterns out, boat and waves in",
      people: "Edda to the boat, harbour master off",
    },
    noise: "sea",
    bars: { roofs: 0, lanterns: 0, boat: 1, waves: 1 },
    lamps: { amber: 0.12, cyan: 0.85, rose: 0.25 },
    cast: { edda: 338, master: 722 },
  },
  {
    n: 9,
    at: at("20:05:20"),
    name: "Moonrise",
    calls: { light: "Cyan full, amber out", fly: "Moon in, slowly" },
    bars: { moon: 1 },
    lamps: { amber: 0, cyan: 1, rose: 0.35 },
  },
  {
    n: 10,
    at: at("20:06:00"),
    name: "Under the boat",
    calls: { light: "Lime from below the water", sound: "Horn, far off" },
    noise: "horn",
    lamps: { cyan: 0.45, rose: 0, lime: 1 },
  },
  {
    n: 11,
    at: at("20:06:50"),
    name: "Storm",
    calls: { light: "Lime and rose, hard", sound: "Storm", fly: "Moon out, fast" },
    noise: "storm",
    bars: { moon: 0 },
    lamps: { cyan: 0.15, rose: 0.85, lime: 0.75 },
  },
  {
    n: 12,
    at: at("20:07:40"),
    name: "Blackout",
    calls: { light: "Everything out", fly: "Boat and waves out", people: "Edda off" },
    bars: { boat: 0, waves: 0 },
    lamps: { amber: 0, cyan: 0, rose: 0, lime: 0 },
    cast: { edda: 38 },
  },
  {
    n: 13,
    at: at("20:08:10"),
    name: "Interval",
    calls: { light: "House lights up, 20 minutes" },
    lamps: { amber: 0.35, rose: 0.3 },
  },
  {
    n: 14,
    at: at("20:28:10"),
    name: "Kitchen, night",
    calls: { light: "Cyan, little amber", fly: "Kitchen in", people: "Pim on, alone" },
    bars: { kitchen: 1 },
    lamps: { amber: 0.3, cyan: 0.6, rose: 0 },
    cast: { pim: 520 },
  },
  {
    n: 15,
    at: at("20:36:30"),
    name: "Search party",
    calls: {
      light: "Amber low, rose low",
      fly: "Kitchen out, roofs and lanterns in",
      people: "Harbour master on",
    },
    bars: { kitchen: 0, roofs: 1, lanterns: 1 },
    lamps: { amber: 0.55, cyan: 0.3, rose: 0.3 },
    cast: { pim: 250, master: 480 },
  },
  {
    n: 16,
    at: at("20:43:00"),
    name: "Horn in the fog",
    calls: { sound: "Horn, close" },
    noise: "horn",
  },
  {
    n: 17,
    at: at("20:47:20"),
    name: "She rows back",
    calls: {
      light: "Cyan full",
      sound: "Sea, up",
      fly: "Roofs and lanterns out, moon, boat and waves in",
      people: "Edda to the boat, others off",
    },
    noise: "sea",
    bars: { roofs: 0, lanterns: 0, moon: 1, boat: 1, waves: 1 },
    lamps: { amber: 0, cyan: 1, rose: 0.2 },
    cast: { edda: 338, pim: 38, master: 722 },
  },
  {
    n: 18,
    at: at("20:51:00"),
    name: "Dawn",
    calls: { light: "Rose and amber, 9 seconds", fly: "Moon out, roofs in" },
    bars: { moon: 0, roofs: 1 },
    lamps: { amber: 0.75, cyan: 0.35, rose: 1 },
  },
  {
    n: 19,
    at: at("20:55:40"),
    name: "All on the quay",
    calls: {
      sound: "Bell, once",
      fly: "Boat and waves out",
      people: "Edda ashore, Pim and harbour master on",
    },
    noise: "bell",
    bars: { boat: 0, waves: 0 },
    cast: { edda: 380, pim: 316, master: 560 },
  },
  {
    n: 20,
    at: at("20:58:00"),
    name: "Last light",
    calls: { light: "All out, 8 seconds", sound: "Sea out" },
    lamps: { amber: 0, cyan: 0, rose: 0 },
  },
  {
    n: 21,
    at: at("20:58:30"),
    name: "Bows",
    calls: { light: "Everything on", fly: "Lanterns in", people: "All three to the front" },
    bars: { lanterns: 1 },
    lamps: { amber: 1, cyan: 0.7, rose: 0.8 },
    cast: { edda: 380, pim: 300, master: 460 },
  },
];

/** Planned end of the evening: the last bow. */
export const down = at("21:00:00");

const preset: Picture = {
  bars: { moon: 0, roofs: 0, kitchen: 0, boat: 0, waves: 0, lanterns: 0 },
  lamps: { amber: 0.3, cyan: 0, rose: 0.3, lime: 0 },
  cast: { ...wings },
};

/** The stage after so many cues. Every cue changes only what it names. */
export const pictures: Picture[] = cues.reduce<Picture[]>(
  (all, cue) => {
    const last = all[all.length - 1];
    all.push({
      bars: { ...last.bars, ...cue.bars },
      lamps: { ...last.lamps, ...cue.lamps },
      cast: { ...last.cast, ...cue.cast },
    });
    return all;
  },
  [preset],
);

/** Tonight so far: how many seconds behind the plan each cue went. */
export const lateSoFar = [130, 128, 116, 121, 104, 88, 72];
export const opening = {
  gone: lateSoFar.map((late, i) => cues[i].at + late),
  now: at("20:05:06"),
};

/**
 * How late the evening runs. The last cue sets it, and it grows once the next one is overdue.
 * Negative is early.
 */
export function lateness(gone: number[], now: number) {
  const last = gone.length - 1;
  const drift = last < 0 ? 0 : gone[last] - cues[last].at;
  const next = cues[gone.length];
  return next ? Math.max(drift, now - next.at) : drift;
}

/** Seconds until the next cue is expected, taking tonight's delay into account. */
export function untilNext(gone: number[], now: number) {
  const next = cues[gone.length];
  if (!next) return 0;
  return next.at + lateness(gone, now) - now;
}

/** The next cue that brings this person on (0: none is left), and in how many seconds. */
export function entrance(who: Cast, gone: number[], now: number) {
  if (pictures[gone.length].cast[who] !== wings[who]) return { on: true, cue: 0, inside: 0 };
  const i = cues.findIndex((_, k) => k >= gone.length && pictures[k + 1].cast[who] !== wings[who]);
  if (i < 0) return { on: false, cue: 0, inside: 0 };
  return { on: false, cue: cues[i].n, inside: cues[i].at + lateness(gone, now) - now };
}

const two = (n: number) => String(n).padStart(2, "0");
export const clock = (t: number, seconds = true) => {
  const s = Math.floor(t);
  const hm = `${two(Math.floor(s / 3600))}:${two(Math.floor(s / 60) % 60)}`;
  return seconds ? `${hm}:${two(s % 60)}` : hm;
};
export const span = (t: number) => {
  const s = Math.floor(Math.abs(t));
  return `${Math.floor(s / 60)}:${two(s % 60)}`;
};

export const rooms: { who: Cast; room: number; part: string; player: string }[] = [
  { who: "edda", room: 1, part: "Edda", player: "Ines Varga" },
  { who: "pim", room: 2, part: "Pim", player: "Tomi Adair" },
  { who: "master", room: 3, part: "Harbour master", player: "Joel Okafor" },
];
