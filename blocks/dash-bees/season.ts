/* One season in twenty-six weeks. Honey is a running account: what is in bloom, minus rain, minus what the bees eat.
   Weight, stores and the comb are all worked out from it. Example data for an invented apiary. */

export type Bloom = {
  name: string;
  from: number;
  to: number;
  /** Kilos a strong hive brings home in a dry week. */
  flow: number;
  place: string;
  metres: number;
  /** Degrees to the right of the sun, seen from the hive. */
  turn: number;
};

export const blooms: Bloom[] = [
  { name: "Willow", from: 0, to: 2, flow: 1.2, place: "the river willows", metres: 450, turn: -35 },
  {
    name: "Fruit trees",
    from: 3,
    to: 5,
    flow: 1.9,
    place: "the old orchard",
    metres: 300,
    turn: 60,
  },
  {
    name: "Rapeseed",
    from: 6,
    to: 8,
    flow: 3,
    place: "the field at the mill",
    metres: 1200,
    turn: 20,
  },
  {
    name: "Robinia",
    from: 9,
    to: 10,
    flow: 4.2,
    place: "the railway bank",
    metres: 900,
    turn: -70,
  },
  {
    name: "Linden",
    from: 11,
    to: 14,
    flow: 3.5,
    place: "the village avenue",
    metres: 700,
    turn: 40,
  },
  {
    name: "Clover",
    from: 15,
    to: 18,
    flow: 2.6,
    place: "the lower meadow",
    metres: 350,
    turn: -20,
  },
  { name: "Heather", from: 19, to: 22, flow: 2.7, place: "the moor", metres: 2100, turn: 75 },
  {
    name: "Ivy",
    from: 23,
    to: 25,
    flow: 1.9,
    place: "the churchyard wall",
    metres: 550,
    turn: -50,
  },
];

export const WEEKS = 26;
const HARVEST = 17;

/** Warmest hour on an average day, and days with rain. */
const warm = [
  11, 13, 14, 16, 15, 18, 19, 20, 18, 23, 24, 25, 26, 24, 27, 28, 29, 27, 28, 26, 25, 24, 22, 21,
  19, 18,
];
const rain = [3, 2, 4, 1, 3, 2, 1, 2, 5, 1, 2, 1, 1, 4, 1, 0, 1, 2, 1, 3, 2, 1, 3, 2, 3, 2];
const queen = [
  60, 74, 90, 108, 126, 146, 164, 180, 192, 200, 204, 204, 200, 192, 182, 170, 156, 142, 128, 116,
  104, 92, 80, 68, 56, 46,
];

export type Hive = {
  id: string;
  name: string;
  power: number;
  stores: number;
  damp: number;
  note: string;
};

export const hives: Hive[] = [
  { id: "gate", name: "Gate", power: 1, stores: 8.5, damp: 0, note: "Old queen, calm bees." },
  {
    id: "orchard",
    name: "Orchard",
    power: 1.09,
    stores: 9.4,
    damp: -2,
    note: "The strongest of the four.",
  },
  {
    id: "stream",
    name: "Stream",
    power: 0.82,
    stores: 7.2,
    damp: 5,
    note: "Stands in the damp corner.",
  },
  {
    id: "hedge",
    name: "Hedge",
    power: 0.7,
    stores: 6,
    damp: 1,
    note: "Last year's swarm, still growing.",
  },
];

export type Week = {
  honey: number;
  /** Honey taken out this week. */
  taken: number;
  weight: number;
  change: number;
  brood: number;
  pollen: number;
  nest: number;
  damp: number;
};

const one = (v: number) => Math.round(v * 10) / 10;

export const bloomOf = (week: number) =>
  blooms.find((b) => week >= b.from && week <= b.to) ?? blooms[0];

export const weather = (week: number) => ({ high: warm[week], wet: rain[week] });

function account(hive: Hive): Week[] {
  const out: Week[] = [];
  let honey = hive.stores;
  for (let w = 0; w < WEEKS; w++) {
    const b = bloomOf(w);
    const size = queen[w] / 204;
    honey += b.flow * hive.power * (1 - rain[w] / 9) * (0.45 + 0.55 * size) - (0.5 + 0.55 * size);
    let taken = 0;
    if (w === HARVEST) {
      taken = one(honey - 11);
      honey -= taken;
    }
    honey = Math.min(32, honey);
    const brood = Math.round(queen[w] * (0.5 + 0.5 * hive.power));
    const pollen = Math.round((22 + b.flow * 5) * (0.6 + 0.4 * hive.power));
    /* Boxes, floor, roof and wax 24 kg, then the bees themselves, then brood and pollen. */
    const weight = 24 + 1.4 + 3.2 * size * hive.power + (brood + pollen) * 0.012 + one(honey);
    out.push({
      honey: one(honey),
      taken,
      weight: one(weight),
      change: out.length ? one(one(weight) - out[w - 1].weight) : 0,
      brood,
      pollen,
      nest: one(34.3 + warm[w] * 0.028 + (hive.power - 0.8) * 0.8),
      damp: 55 + hive.damp + rain[w],
    });
  }
  return out;
}

export const seasons = Object.fromEntries(hives.map((h) => [h.id, account(h)])) as Record<
  string,
  Week[]
>;

const months = ["March", "April", "May", "June", "July", "August", "September"];
const days = [31, 30, 31, 30, 31, 31, 30];

/** The first week begins on 30 March. */
export function dates(week: number) {
  const find = (n: number) => {
    let m = 0;
    let d = n;
    while (d > days[m]) d -= days[m++];
    return { d, m };
  };
  const a = find(30 + week * 7);
  const b = find(36 + week * 7);
  return a.m === b.m
    ? `${a.d} to ${b.d} ${months[a.m]}`
    : `${a.d} ${months[a.m]} to ${b.d} ${months[b.m]}`;
}

export const monthStarts = [
  { name: "April", at: 2 / 7 },
  { name: "May", at: 32 / 7 },
  { name: "June", at: 63 / 7 },
  { name: "July", at: 93 / 7 },
  { name: "August", at: 124 / 7 },
  { name: "September", at: 155 / 7 },
];

export type Task = { id: string; text: string };

const plan: [number, number, string][] = [
  [0, 2, "Lift the hive at the back: is there food left?"],
  [0, 4, "Swap the floor for a clean one"],
  [3, 5, "Put the first honey box on"],
  [5, 11, "Look for queen cells, every seven days"],
  [6, 8, "Give them frames with fresh foundation"],
  [9, 12, "Add a second honey box"],
  [12, 16, "Check how much honey is capped"],
  [13, 16, "Clean the extractor and the jars"],
  [17, 17, "Take the honey off"],
  [17, 19, "Treat against varroa mites"],
  [18, 22, "Make the entrance small, wasps are about"],
  [20, 25, "Weigh the stores: they need about 15 kg"],
  [23, 25, "Put the mouse guard on"],
];

export const tasksOf = (week: number): Task[] =>
  plan
    .map(([from, to, text], i) => ({ from, to, text, id: `t${i}` }))
    .filter((t) => week >= t.from && week <= t.to)
    .slice(0, 3);
