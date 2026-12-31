// Prices and facts in one place. Whole pounds, so sums stay exact.
export type Finish = "tomato" | "chalk" | "butter";

export const finishes: Record<Finish, { label: string; colour: string; src: string }> = {
  tomato: { label: "Tomato", colour: "#e4482c", src: "/blocks/headphone-launch/tomato.webp" },
  chalk: { label: "Chalk", colour: "#f0eee6", src: "/blocks/headphone-launch/chalk.webp" },
  butter: { label: "Butter", colour: "#e3cb35", src: "/blocks/headphone-launch/butter.webp" },
};

export const ONE = 189;
export const LIGHT = 99;

export type Part = { id: string; name: string; note: string; price: number; x: number; y: number };
export const parts: Part[] = [
  { id: "pad", name: "Headband pad", note: "Two buttons, one minute", price: 15, x: 62, y: 15 },
  { id: "hinge", name: "Hinge", note: "One screw, five minutes", price: 12, x: 20, y: 40 },
  {
    id: "battery",
    name: "Battery",
    note: "Behind the left cap, five minutes",
    price: 24,
    x: 20,
    y: 62,
  },
  {
    id: "cushions",
    name: "Pair of cushions",
    note: "Twist off, twist on",
    price: 19,
    x: 79,
    y: 76,
  },
  { id: "cap", name: "Pair of caps", note: "In any of the three colours", price: 18, x: 7, y: 88 },
];

export const STREET = 74;
export const QUIET = 38;
export const heard = (p: number) => Math.round(STREET - (STREET - QUIET) * p);

export const delivery = (sum: number) => (sum === 0 || sum >= 50 ? 0 : 4);
