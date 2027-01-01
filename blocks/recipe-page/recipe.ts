/** Everything the page knows about the dish. Amounts are for one person and scale with `people`. */

export const PEOPLE = { min: 2, max: 8, start: 4 };

export type Unit = "g" | "ml" | "tbsp" | "tsp" | "piece";

export type Ingredient = {
  id: string;
  name: string;
  note?: string;
  perPerson: number;
  unit: Unit;
  /** Amounts are rounded to a multiple of this, so they can be measured in a kitchen. */
  round: number;
  /** One and many, for things that are counted. */
  word?: [string, string];
};

export const INGREDIENTS: Ingredient[] = [
  {
    id: "salmon",
    name: "Salmon fillet",
    note: "about 140 g each",
    perPerson: 1,
    unit: "piece",
    round: 1,
    word: ["piece", "pieces"],
  },
  { id: "sweet", name: "Sweet potato", perPerson: 150, unit: "g", round: 10 },
  { id: "broccoli", name: "Broccoli", perPerson: 100, unit: "g", round: 10 },
  { id: "onion", name: "Onion", perPerson: 0.25, unit: "piece", round: 0.5 },
  { id: "quinoa", name: "Quinoa", perPerson: 60, unit: "g", round: 10 },
  { id: "water", name: "Water", note: "for the quinoa", perPerson: 150, unit: "ml", round: 50 },
  { id: "almonds", name: "Blanched almonds", perPerson: 20, unit: "g", round: 10 },
  { id: "parsley", name: "Flat parsley", perPerson: 10, unit: "g", round: 5 },
  {
    id: "celery",
    name: "Celery",
    perPerson: 0.5,
    unit: "piece",
    round: 0.5,
    word: ["stick", "sticks"],
  },
  { id: "lemon", name: "Lemon", perPerson: 0.25, unit: "piece", round: 0.5 },
  { id: "oil", name: "Olive oil", perPerson: 1, unit: "tbsp", round: 0.5 },
  { id: "salt", name: "Fine salt", perPerson: 0.25, unit: "tsp", round: 0.5 },
];

const byId = new Map(INGREDIENTS.map((item) => [item.id, item]));

export function ingredient(id: string): Ingredient {
  const found = byId.get(id);
  if (!found) throw new Error(`Unknown ingredient: ${id}`);
  return found;
}

export type Step = {
  id: string;
  title: string;
  /** `{oil}` prints the amount, `{oil/2}` half of it. */
  text: string;
  /** Said only from this number of people on. */
  crowd?: { from: number; text: string };
  uses: string[];
  timer?: { minutes: number; label: string };
};

export const STEPS: Step[] = [
  {
    id: "cut",
    title: "Heat the oven, cut the roots",
    text: "Oven to 200°C, or 180°C with the fan on. Cut {sweet} of sweet potato into 3 cm chunks, skin and all. Cut the onion into thick wedges.",
    uses: ["sweet", "onion"],
  },
  {
    id: "roast",
    title: "Roast them first",
    text: "On your biggest tray, toss both with {oil/2} of oil and {salt/2} of salt. Spread them out in one layer and roast.",
    crowd: { from: 5, text: "Use two trays and swap them over when you add the broccoli." },
    uses: ["sweet", "onion", "oil", "salt"],
    timer: { minutes: 15, label: "Sweet potato" },
  },
  {
    id: "quinoa",
    title: "Simmer the quinoa",
    text: "Rinse {quinoa} of quinoa in a sieve. Bring it to the boil in {water} of water, put the lid on and turn the heat right down.",
    uses: ["quinoa", "water"],
    timer: { minutes: 15, label: "Quinoa" },
  },
  {
    id: "broccoli",
    title: "Broccoli joins the tray",
    text: "Cut {broccoli} of broccoli into florets. Turn the sweet potato over, tuck the broccoli in between and put the tray back.",
    uses: ["broccoli"],
    timer: { minutes: 8, label: "Broccoli" },
  },
  {
    id: "salmon",
    title: "Too much parsley, then the salmon",
    text: "Chop {parsley} of parsley. Mix half with {oil/2} of oil, {salt/2} of salt and black pepper, and press it onto the salmon. Lay the fish among the vegetables, skin down, and roast. Wash your hands and the board.",
    uses: ["salmon", "parsley", "oil", "salt"],
    timer: { minutes: 12, label: "Salmon" },
  },
  {
    id: "rest",
    title: "Rest the quinoa",
    text: "Take the pan off the heat and leave the lid on. Then loosen it with a fork, squeeze in the lemon and stir {almonds} of almonds through.",
    uses: ["lemon", "almonds"],
    timer: { minutes: 5, label: "Quinoa, resting" },
  },
  {
    id: "serve",
    title: "Check the fish and serve",
    text: "The salmon is done when it is the same pale pink all the way through and at least 63°C in the thickest part. Slice {celery} of celery over the top and finish with the other {parsley/2} of parsley.",
    uses: ["celery", "parsley"],
  },
];

const FRACTIONS: Record<string, string> = { "0.25": "¼", "0.5": "½", "0.75": "¾" };

function withFraction(value: number) {
  const whole = Math.floor(value);
  const part = FRACTIONS[String(value - whole)] ?? "";
  return whole === 0 && part ? part : `${whole}${part}`;
}

/** The rounded number for so many people. `share` is the part a step uses. */
export function quantity(item: Ingredient, people: number, share = 1) {
  const total = Math.max(
    item.round,
    Math.round((item.perPerson * people) / item.round) * item.round,
  );
  return total * share;
}

export function amount(item: Ingredient, people: number, share = 1): string {
  const value = quantity(item, people, share);
  if (item.unit === "g" || item.unit === "ml")
    return `${value.toLocaleString("en-GB")} ${item.unit}`;
  if (item.unit === "piece") {
    const word = item.word?.[value > 1 ? 1 : 0];
    return word ? `${withFraction(value)} ${word}` : withFraction(value);
  }
  return `${withFraction(value)} ${item.unit}`;
}

export type Part = { key: string; text: string; amount: boolean };

/** Splits a step into plain words and amounts for the chosen number of people. */
export function parts(text: string, people: number): Part[] {
  return text.split(/(\{[^}]+\})/).map((piece, index) => {
    const match = piece.match(/^\{(\w+)(?:\/(\d))?\}$/);
    const key = `${index}-${match ? match[1] : "words"}`;
    if (!match) return { key, text: piece, amount: false };
    return {
      key,
      amount: true,
      text: amount(ingredient(match[1]), people, 1 / Number(match[2] ?? 1)),
    };
  });
}

/** What one step needs of an ingredient: the share named in its text, or all of it. */
export function stepAmount(step: Step, id: string, people: number) {
  const share = step.text.match(new RegExp(`\\{${id}/(\\d)\\}`))?.[1];
  return amount(ingredient(id), people, 1 / Number(share ?? 1));
}

/** An ingredient is in the pan once every step that uses it is done. */
export function usedUp(id: string, done: ReadonlySet<string>) {
  return STEPS.filter((step) => step.uses.includes(id)).every((step) => done.has(step.id));
}
