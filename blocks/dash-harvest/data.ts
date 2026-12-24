/** Hours are counted from midnight today, so yesterday's plucking has a negative hour. */
export const DAY = { from: 5.5, to: 18.5, now: 7.2 };

export const axes = ["Aroma", "Sweetness", "Body", "Brightness", "Finish"] as const;

export type Garden = {
  id: string;
  name: string;
  height: string;
  /** Where the picture leans when this garden is picked: a point on it, and how close. */
  view: [x: number, y: number, zoom: number];
};

export const gardens: Garden[] = [
  { id: "upper", name: "Upper Bank", height: "1,640 m", view: [0.2, 0.3, 1.09] },
  { id: "heron", name: "Heron Slope", height: "1,480 m", view: [0.85, 0.42, 1.12] },
  { id: "mill", name: "Mill Garden", height: "1,290 m", view: [0.55, 0.62, 1.1] },
];

export type Lot = {
  id: string;
  name: string;
  garden: string;
  /** Made tea, in kilos. */
  made: number;
  /** What happens to the leaf, and the hour each step ends. The first number is the start. */
  start: number;
  steps: [name: string, end: number][];
  /** When it is on the tasting table. */
  cup: number;
  /** Leaf colour from the bush to the tin, one per step and one to begin with. */
  leaf: string[];
  /** Out of 20 for each of the five axes, so a lot is scored out of 100. */
  taste: number[];
  note: string;
};

export const lots: Lot[] = [
  {
    id: "UB-118",
    name: "First Light Black",
    garden: "upper",
    made: 40,
    start: -9,
    steps: [
      ["Plucking", -6],
      ["Withering", 2.4],
      ["Rolling", 3.6],
      ["Oxidising", 5.4],
      ["Firing", 6.4],
    ],
    cup: 6.8,
    leaf: ["#7db045", "#83a63f", "#7b8a35", "#8b6a2c", "#8a4a22", "#3d2519"],
    taste: [18, 16, 17, 19, 17],
    note: "Apricot skin and warm malt, with a clean edge.",
  },
  {
    id: "HS-204",
    name: "Heron Green",
    garden: "heron",
    made: 21,
    start: 5.7,
    steps: [
      ["Plucking", 7.9],
      ["Steaming", 8.5],
      ["Rolling", 10.2],
      ["Drying", 12],
    ],
    cup: 12.4,
    leaf: ["#8cc152", "#7db548", "#4f9a3d", "#3f7f37", "#4c7238"],
    taste: [17, 18, 12, 18, 16],
    note: "Pea shoots and sea air. Sweet when it cools.",
  },
  {
    id: "MG-077",
    name: "Mill Oolong",
    garden: "mill",
    made: 27,
    start: -8,
    steps: [
      ["Plucking", -5],
      ["Withering", 6.9],
      ["Bruising", 9.3],
      ["Oxidising", 12.6],
      ["Firing", 14],
    ],
    cup: 14.4,
    leaf: ["#7db045", "#83a63f", "#8a9a3e", "#a08a3a", "#9a6330", "#5a4a30"],
    taste: [19, 17, 15, 16, 18],
    note: "Orchid first, then toasted rice for a long time.",
  },
  {
    id: "UB-119",
    name: "Slow White",
    garden: "upper",
    made: 9,
    start: -10,
    steps: [
      ["Plucking", -8],
      ["Withering", 13.4],
      ["Drying", 15],
    ],
    cup: 15.3,
    leaf: ["#a9c47c", "#b1c28d", "#c2c3a0", "#cfcab0"],
    taste: [16, 19, 11, 15, 19],
    note: "Melon and fresh hay. Quiet, and very long.",
  },
  {
    id: "MG-078",
    name: "Pine Smoke",
    garden: "mill",
    made: 30,
    start: -7,
    steps: [
      ["Plucking", -4],
      ["Withering", 7.8],
      ["Rolling", 9],
      ["Oxidising", 11.6],
      ["Smoking", 16.4],
    ],
    cup: 16.8,
    leaf: ["#7db045", "#83a63f", "#7b8a35", "#8b6a2c", "#7a4324", "#2c211d"],
    taste: [19, 13, 19, 12, 18],
    note: "Campfire and plum. One for cold evenings.",
  },
  {
    id: "HS-205",
    name: "Late Heron Black",
    garden: "heron",
    made: 33,
    start: 13,
    steps: [
      ["Plucking", 16.2],
      ["Withering", 28],
      ["Rolling", 29.5],
      ["Oxidising", 32],
      ["Firing", 33],
    ],
    cup: 33.5,
    leaf: ["#8cc152", "#83a63f", "#7b8a35", "#8b6a2c", "#8a4a22", "#3d2519"],
    taste: [16, 17, 18, 17, 16],
    note: "Last week it was cocoa and dried fig.",
  },
];

export const clock = (hour: number) => {
  const m = Math.round((((hour % 24) + 24) % 24) * 60);
  return `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

/** Where a lot stands at an hour: 0 to 1 over all steps, the step's name, and its colour. */
export function stage(lot: Lot, hour: number) {
  const n = lot.steps.length;
  if (hour < lot.start) return { at: 0, name: `Plucking at ${clock(lot.start)}`, step: -1 };
  let from = lot.start;
  for (const [i, [name, end]] of lot.steps.entries()) {
    if (hour < end) return { at: (i + (hour - from) / (end - from)) / n, name, step: i };
    from = end;
  }
  return { at: 1, name: hour < lot.cup ? "Cooling" : "Ready", step: n };
}

const rgb = (hex: string) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));

/** Mixes along a row of colours. */
export function blend(colours: string[], at: number) {
  const x = Math.min(0.9999, Math.max(0, at)) * (colours.length - 1);
  const i = Math.floor(x);
  const a = rgb(colours[i]);
  const b = rgb(colours[i + 1]);
  return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * (x - i))).join(" ")})`;
}

/** The weather, read from a few points in the day. */
const points: [hour: number, degrees: number, damp: number][] = [
  [5.5, 11, 97],
  [8, 14, 90],
  [11, 20, 68],
  [14, 24, 55],
  [16.5, 22, 61],
  [18.5, 17, 78],
];

export function weather(hour: number) {
  const i = Math.max(
    0,
    Math.min(
      points.length - 2,
      points.findLastIndex((p) => p[0] <= hour),
    ),
  );
  const [a, b] = [points[i], points[i + 1]];
  const t = Math.min(1, Math.max(0, (hour - a[0]) / (b[0] - a[0])));
  return {
    degrees: Math.round(a[1] + (b[1] - a[1]) * t),
    damp: Math.round(a[2] + (b[2] - a[2]) * t),
  };
}

export const saying = (hour: number) => {
  if (hour < 6.6) return "Mist in the valley. The first baskets are out.";
  if (hour < 9) return "The mist is lifting off the lower rows.";
  if (hour < 12.5) return "Clear, with dry leaves. Good for plucking.";
  if (hour < 16.2) return "Warm and still. Heron Slope is being plucked again.";
  return "Low sun. The last leaf is going in to wither.";
};
