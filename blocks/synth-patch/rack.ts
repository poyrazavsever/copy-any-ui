/** What is on the panel, which cables the three patches start with, and what a patch looks like. */

export const SHAPES = ["sine", "triangle", "sawtooth", "square"] as const;
const SHAPE_NAMES = ["Sine", "Triangle", "Saw", "Square"];

export type KnobId =
  | "tuneA"
  | "shapeA"
  | "tuneB"
  | "shapeB"
  | "cutoff"
  | "edge"
  | "time"
  | "repeats"
  | "speed"
  | "depth"
  | "volume";
export type Values = Record<KnobId, number>;
export type SocketId =
  | "a.pitch"
  | "a.out"
  | "b.pitch"
  | "b.out"
  | "f.one"
  | "f.two"
  | "f.cutoff"
  | "f.out"
  | "e.in"
  | "e.out"
  | "w.one"
  | "w.two"
  | "s.one"
  | "s.two";
export type Link = { from: SocketId; to: SocketId };

export const hertz = (v: number) => 80 * 2 ** (v / 15);
export const seconds = (v: number) => 0.06 + (v / 100) * 0.64;
export const wobbles = (v: number) => 0.1 * 2 ** (v / 14.5);

type Knob = { id: KnobId; label: string; max: number; min?: number; text: (v: number) => string };
const percent = (v: number) => `${v}%`;
const semis = (v: number) => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : "0");
const freq = (v: number) => {
  const f = hertz(v);
  return f < 1000 ? `${Math.round(f)} Hz` : `${(f / 1000).toFixed(1)} kHz`;
};

export type Module = {
  id: string;
  name: string;
  knobs: Knob[];
  ins: [SocketId, string][];
  outs: [SocketId, string][];
};
const voice = (side: "A" | "B"): Module => ({
  id: side,
  name: `Voice ${side}`,
  knobs: [
    { id: `tune${side}`, label: "Tune", min: -12, max: 12, text: semis },
    { id: `shape${side}`, label: "Shape", max: 3, text: (v) => SHAPE_NAMES[v] },
  ],
  ins: [[side === "A" ? "a.pitch" : "b.pitch", "Pitch"]],
  outs: [[side === "A" ? "a.out" : "b.out", "Out"]],
});
export const MODULES: Module[] = [
  voice("A"),
  voice("B"),
  {
    id: "filter",
    name: "Filter",
    knobs: [
      { id: "cutoff", label: "Cutoff", max: 100, text: freq },
      { id: "edge", label: "Edge", max: 100, text: percent },
    ],
    ins: [
      ["f.one", "In 1"],
      ["f.two", "In 2"],
      ["f.cutoff", "Cutoff"],
    ],
    outs: [["f.out", "Out"]],
  },
  {
    id: "echo",
    name: "Echo",
    knobs: [
      { id: "time", label: "Time", max: 100, text: (v) => `${Math.round(seconds(v) * 1000)} ms` },
      { id: "repeats", label: "Repeats", max: 85, text: percent },
    ],
    ins: [["e.in", "In"]],
    outs: [["e.out", "Out"]],
  },
  {
    id: "wobble",
    name: "Wobble",
    knobs: [
      { id: "speed", label: "Speed", max: 100, text: (v) => `${wobbles(v).toFixed(1)} Hz` },
      { id: "depth", label: "Depth", max: 100, text: percent },
    ],
    ins: [],
    outs: [
      ["w.one", "Out 1"],
      ["w.two", "Out 2"],
    ],
  },
  {
    id: "speaker",
    name: "Speaker",
    knobs: [{ id: "volume", label: "Volume", max: 100, text: percent }],
    ins: [
      ["s.one", "In 1"],
      ["s.two", "In 2"],
    ],
    outs: [],
  },
];

const names = new Map<SocketId, string>();
const outs = new Set<SocketId>();
for (const m of MODULES) {
  for (const [id, label] of [...m.ins, ...m.outs]) names.set(id, `${m.name}, ${label}`);
  for (const [id] of m.outs) outs.add(id);
}
export const nameOf = (id: SocketId) => names.get(id) ?? id;
export const isOut = (id: SocketId) => outs.has(id);

export type Patch = {
  name: string;
  links: Link[];
  values: Values;
  /** One step each eighth; null is a rest. Semitones above the lowest key. */
  loop: (number | null)[];
  bpm: number;
};
const link = (from: SocketId, to: SocketId): Link => ({ from, to });
export const PATCHES: Patch[] = [
  {
    name: "Slow tide",
    links: [
      link("a.out", "f.one"),
      link("b.out", "f.two"),
      link("w.one", "f.cutoff"),
      link("f.out", "s.one"),
    ],
    values: {
      tuneA: 0,
      shapeA: 2,
      tuneB: -12,
      shapeB: 3,
      cutoff: 44,
      edge: 38,
      time: 45,
      repeats: 40,
      speed: 24,
      depth: 62,
      volume: 70,
    },
    loop: [0, null, 7, null, 10, null, 7, 3, 5, null, 12, null, 10, null, 7, null],
    bpm: 84,
  },
  {
    name: "Attic radio",
    links: [
      link("a.out", "e.in"),
      link("w.two", "a.pitch"),
      link("e.out", "f.one"),
      link("f.out", "s.two"),
    ],
    values: {
      tuneA: 12,
      shapeA: 1,
      tuneB: 0,
      shapeB: 0,
      cutoff: 70,
      edge: 20,
      time: 52,
      repeats: 58,
      speed: 80,
      depth: 14,
      volume: 72,
    },
    loop: [0, 4, 7, null, 11, null, null, null, 9, 7, 4, null, 2, null, null, null],
    bpm: 104,
  },
  {
    name: "Two bees",
    links: [link("a.out", "s.one"), link("b.out", "s.two"), link("w.one", "b.pitch")],
    values: {
      tuneA: 0,
      shapeA: 2,
      tuneB: 7,
      shapeB: 2,
      cutoff: 60,
      edge: 20,
      time: 30,
      repeats: 30,
      speed: 52,
      depth: 22,
      volume: 58,
    },
    loop: [0, 0, null, 3, 5, null, 3, null, 0, 0, null, 7, 5, null, 3, null],
    bpm: 116,
  },
];

const audio: Partial<Record<SocketId, SocketId[]>> = {
  "f.out": ["f.one", "f.two"],
  "e.out": ["e.in"],
};
const control: Partial<Record<SocketId, SocketId>> = {
  "f.out": "f.cutoff",
  "a.out": "a.pitch",
  "b.out": "b.pitch",
};

/** Every socket whose signal can be heard in the speaker. Empty when no voice gets there. */
export function live(links: Link[]) {
  const on = new Set<SocketId>();
  const walk = (to: SocketId, seen: SocketId[]): boolean => {
    const l = links.find((x) => x.to === to);
    if (!l || seen.includes(l.from)) return false;
    const deep = [...seen, l.from];
    const heard = audio[l.from]
      ? (audio[l.from] ?? []).map((i) => walk(i, deep)).some(Boolean)
      : true;
    if (!heard) return false;
    on.add(to).add(l.from);
    const c = control[l.from];
    if (c) walk(c, deep);
    return true;
  };
  for (const to of ["s.one", "s.two"] as const) {
    const l = links.find((x) => x.to === to);
    // The wobble on its own is too low to hear.
    if (l && l.from[0] !== "w") walk(to, []);
  }
  return on;
}

const waves = [
  (p: number) => Math.sin(p * Math.PI * 2),
  (p: number) => 1 - 4 * Math.abs(((p + 0.25) % 1) - 0.5),
  (p: number) => 1 - 2 * (p % 1),
  (p: number) => (p % 1 < 0.5 ? 0.8 : -0.8),
];

/** The wave this patch makes, worked out on paper: for the glass while nothing sounds. */
export function drawing(links: Link[], v: Values, count: number) {
  const sum = (to: SocketId, t: number, deep: number): number => {
    let all = 0;
    for (const l of links) if (l.to === to) all += out(l.from, t, deep + 1);
    return all;
  };
  const out = (id: SocketId, t: number, deep: number): number => {
    if (deep > 6) return 0;
    if (id[0] === "w") return (Math.sin(t * (0.9 + v.speed / 40) + 0.6) * v.depth) / 100;
    if (id[0] === "a" || id[0] === "b") {
      const [tune, shape, pitch] =
        id[0] === "a"
          ? [v.tuneA, v.shapeA, "a.pitch" as const]
          : [v.tuneB, v.shapeB, "b.pitch" as const];
      return waves[shape](t * 2 ** (tune / 12) + 40 + sum(pitch, t, deep) * 0.9) * 0.62;
    }
    if (id === "e.out") return sum("e.in", t, deep) * 0.8 + sum("e.in", t - 0.37, deep) * 0.4;
    const open = Math.min(1, Math.max(0, v.cutoff / 100 + sum("f.cutoff", t, deep) * 0.35));
    const wide = 0.62 * (1 - open) ** 1.4;
    let all = 0;
    for (let i = 0; i < 9; i++) {
      const at = t + (i / 8 - 0.5) * wide;
      all += sum("f.one", at, deep) + sum("f.two", at, deep);
    }
    return (all / 9) * 1.15;
  };
  return Float32Array.from({ length: count }, (_, i) => {
    const t = (i / count) * 5.2;
    const y = sum("s.one", t, 0) + sum("s.two", t, 0);
    return Math.tanh(y * 1.1) * (v.volume / 100) ** 0.5;
  });
}
