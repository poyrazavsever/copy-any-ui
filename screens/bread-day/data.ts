/** Everything here is sample data: put your own bread in its place. All times are minutes. */

export const START = 8 * 60;
export const EARLIEST = 5 * 60;
export const LATEST = 11 * 60;
/** How many steps are done when the sample opens. */
export const DONE = 4;

/** Baking with the lid on never changes; without it you choose the crust. */
export const LID_ON = 20;
export const LID_OFF = { usual: 20, least: 15, most: 30 };

type Step = { name: string; work: number; wait: number; doing: string };
/** A kitchen at about 23 degrees. Every step is a little work and then a long wait. */
const STEPS: Step[] = [
  { name: "Mix flour and water", work: 10, wait: 50, doing: "rest" },
  { name: "Starter and salt", work: 10, wait: 50, doing: "rise" },
  { name: "Fold", work: 5, wait: 55, doing: "rise" },
  { name: "Fold again", work: 5, wait: 55, doing: "rise" },
  { name: "Last fold", work: 5, wait: 175, doing: "rise" },
  { name: "Shape", work: 15, wait: 105, doing: "rest in the basket" },
  { name: "Heat oven and pot", work: 5, wait: 55, doing: "heating" },
  { name: "Into the oven", work: 5, wait: 0, doing: "baking" },
  { name: "Out to cool", work: 0, wait: 75, doing: "cooling" },
  { name: "Cut it", work: 0, wait: 0, doing: "" },
];
export type Placed = Step & { at: number };

/** Every step with the minutes from the start of the day. */
export function day(lidOff: number) {
  let at = 0;
  const steps = STEPS.map((step) => {
    const wait = step.doing === "baking" ? LID_ON + lidOff : step.wait;
    const placed: Placed = { ...step, wait, at };
    at += step.work + wait;
    return placed;
  });
  return { steps, long: at };
}

export const clock = (minutes: number) =>
  `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
export const long = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours ? `${hours} h` : "", rest ? `${rest} min` : ""].filter(Boolean).join(" ");
};

/** Grams of flour in one loaf. Everything else is a percentage of it. */
const FLOUR = 500;
export const MOST_LOAVES = 4;
export const WATER = { usual: 75, least: 65, most: 85, step: 5 };

export type Weight = { id: string; name: string; percent: number; grams: number };
export function dough(loaves: number, water: number) {
  const parts: [string, string, number][] = [
    ["wheat", "Bread flour", 90],
    ["rye", "Rye flour", 10],
    ["water", "Water", water],
    ["starter", "Starter", 20],
    ["salt", "Salt", 2],
  ];
  const weights: Weight[] = parts.map(([id, name, percent]) => ({
    id,
    name,
    percent,
    grams: (FLOUR * loaves * percent) / 100,
  }));
  return { weights, total: weights.reduce((sum, one) => sum + one.grams, 0) };
}
export const grams = (weight: number) => `${weight.toLocaleString("en-GB")} g`;

export const feel = (water: number) => {
  if (water <= 65) return "Firm, easy to shape";
  if (water <= 70) return "Calm, good for a first loaf";
  if (water <= 75) return "Soft, a little sticky";
  if (water <= 80) return "Loose, with open crumb";
  return "Very wet, for quick hands";
};

export const crustName = (lidOff: number) => {
  if (lidOff < 18) return "Light";
  if (lidOff < 22) return "Golden";
  if (lidOff < 27) return "Deep brown";
  return "Nearly black";
};
