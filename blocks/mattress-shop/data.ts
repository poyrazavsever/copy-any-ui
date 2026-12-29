export type Pose = "side" | "back" | "front";
export type Heat = "warm" | "even" | "cold";
export type Weight = 0 | 1 | 2 | 3;
export type BedId = "harbour" | "meadow" | "ember";

/** pick is a firmness the visitor tries by hand; null means our own advice. */
export type Sleeper = { pose: Pose; weight: Weight; heat: Heat; pick: number | null };

export const POSES: { id: Pose; label: string }[] = [
  { id: "side", label: "Side" },
  { id: "back", label: "Back" },
  { id: "front", label: "Front" },
];
export const WEIGHTS: { id: Weight; label: string }[] = [
  { id: 0, label: "Under 60" },
  { id: 1, label: "60 to 80" },
  { id: 2, label: "80 to 100" },
  { id: 3, label: "Over 100" },
];
export const HEATS: { id: Heat; label: string }[] = [
  { id: "warm", label: "Too warm" },
  { id: "even", label: "Fine" },
  { id: "cold", label: "Cold" },
];
export const FEEL = ["", "soft", "medium soft", "medium", "firm", "very firm"];

/** Firmness by position and weight band. The one table all advice on the page comes from. */
const ADVICE: Record<Pose, [number, number, number, number]> = {
  side: [1, 2, 3, 3],
  back: [2, 3, 3, 4],
  front: [3, 4, 4, 5],
};
export const ideal = (p: Sleeper) => ADVICE[p.pose][p.weight];
export const firmness = (p: Sleeper) => p.pick ?? ideal(p);

const WHY: Record<Pose, string> = {
  side: "On your side, shoulder and hip carry you. They need room to sink until the waist is held too.",
  back: "On your back, the hips should settle a little while the small of the back stays supported.",
  front: "On your front, the belly pulls the back into a hollow. A firmer bed holds it level.",
};
export function reason(p: Sleeper) {
  const diff = firmness(p) - ideal(p);
  if (diff > 0)
    return `Too firm for you. Shoulder and hip stay on top and the waist is left without support. We would go back to ${ideal(p)}.`;
  if (diff < 0)
    return `Too soft for you. The hips drop and the spine hangs like a hammock. We would go back to ${ideal(p)}.`;
  const usual = ADVICE[p.pose][1];
  if (ideal(p) < usual) return `${WHY[p.pose]} You are light, so we go one softer.`;
  if (ideal(p) > usual) return `${WHY[p.pose]} You press deeper, so we go one firmer.`;
  return WHY[p.pose];
}

export type Layer = {
  name: string;
  cm: number;
  kind: "wool" | "felt" | "springs" | "latex" | "core" | "foam";
};
export type Bed = {
  id: BedId;
  name: string;
  line: string;
  text: string;
  layers: Layer[];
  prices: [number, number, number, number];
};

export const BEDS: Bed[] = [
  {
    id: "harbour",
    name: "Harbour",
    line: "For people who sleep too warm",
    text: "Air moves through the springs every time you turn over, and wool takes up damp before you feel it.",
    layers: [
      { name: "Wool and cotton", cm: 4, kind: "wool" },
      { name: "Cotton felt", cm: 3, kind: "felt" },
      { name: "Pocket springs", cm: 14, kind: "springs" },
      { name: "Cotton felt", cm: 3, kind: "felt" },
    ],
    prices: [690, 940, 1090, 1340],
  },
  {
    id: "meadow",
    name: "Meadow",
    line: "For people who are fine as they are",
    text: "Two kinds of natural latex. It gives, and it comes straight back. Not for anyone with a latex allergy.",
    layers: [
      { name: "Quilted wool", cm: 3, kind: "wool" },
      { name: "Soft latex", cm: 5, kind: "latex" },
      { name: "Dense latex", cm: 12, kind: "core" },
    ],
    prices: [790, 1080, 1260, 1540],
  },
  {
    id: "ember",
    name: "Ember",
    line: "For people with cold feet",
    text: "Memory foam closes around you and keeps your own warmth near. You turn over more slowly in it.",
    layers: [
      { name: "Wool and knit", cm: 3, kind: "wool" },
      { name: "Memory foam", cm: 5, kind: "foam" },
      { name: "Dense foam", cm: 3, kind: "felt" },
      { name: "Pocket springs", cm: 13, kind: "springs" },
    ],
    prices: [640, 880, 1020, 1260],
  },
];
export const thickness = (b: Bed) => b.layers.reduce((n, l) => n + l.cm, 0);

export const SIZES = [
  { name: "Single", cm: "90 × 190", split: false },
  { name: "Double", cm: "135 × 190", split: false },
  { name: "King", cm: "150 × 200", split: true },
  { name: "Super king", cm: "180 × 200", split: true },
];
export const SPLIT = 90;
export const TAKE_AWAY = 25;
export const COLLECTION = 35;

const BY_HEAT: Record<Heat, BedId> = { warm: "harbour", even: "meadow", cold: "ember" };
/** Two people who disagree about warmth get the bed in between. */
export function bedFor(people: Sleeper[]): BedId {
  const first = people[0].heat;
  return people.every((p) => p.heat === first) ? BY_HEAT[first] : "meadow";
}
export const pounds = (n: number) => `£${n.toLocaleString("en-GB")}`;
