/** Months run from 0 (January) to 12 (the end of December). */
export type Span = [from: number, to: number];
export type Figure =
  | {
      kind: "months";
      keys: [string, string?];
      rows: { name: string; first: Span; later?: Span }[];
    }
  | {
      kind: "bed";
      crops: { name: string; plants: number; box: [number, number, number, number] }[];
    }
  | {
      kind: "list";
      rows: { name: string; note: string; value: string }[];
      total?: [string, string];
    };

export type Answer = {
  id: string;
  ask: string;
  /** Words that lead here when somebody types their own question. */
  hear: string[];
  first: string;
  figure: Figure;
  last: string;
  next: [string, string];
};

export const answers: Answer[] = [
  {
    id: "march",
    ask: "What can I sow in March?",
    hear: ["sow", "march", "seed", "seeds", "spring", "early", "start"],
    first:
      "Start with crops that shrug off a cold night. These four go straight into the ground as soon as the soil stops sticking to your boots.",
    figure: {
      kind: "months",
      keys: ["Sow or plant", "Pick"],
      rows: [
        { name: "Broad beans", first: [1, 4], later: [5, 8] },
        { name: "Peas", first: [2, 6], later: [5, 9] },
        { name: "Spinach", first: [2, 5], later: [4, 7] },
        { name: "Onion sets", first: [2, 4], later: [6, 9] },
      ],
    },
    last: "Tomatoes can start now too, but only on a warm windowsill. Keep them indoors until the last frost has passed.",
    next: ["bed", "compost"],
  },
  {
    id: "bed",
    ask: "Lay out a bed for two",
    hear: [
      "bed",
      "layout",
      "lay",
      "plan",
      "raised",
      "vegetable",
      "vegetables",
      "tomato",
      "tomatoes",
    ],
    first:
      "Here is a bed of 2.4 by 1.2 metres, drawn with north at the top. The tall tomatoes stand at the back, so nothing sits in their shade.",
    figure: {
      kind: "bed",
      crops: [
        { name: "Tomatoes", plants: 4, box: [0, 0, 8, 1] },
        { name: "Dwarf beans", plants: 18, box: [0, 1, 4, 1] },
        { name: "Basil", plants: 8, box: [4, 1, 2, 1] },
        { name: "Chard", plants: 2, box: [6, 1, 2, 1] },
        { name: "Beetroot", plants: 24, box: [0, 2, 3, 1] },
        { name: "Lettuce", plants: 20, box: [3, 2, 5, 1] },
        { name: "Carrots", plants: 64, box: [0, 3, 4, 1] },
        { name: "Spring onions", plants: 48, box: [4, 3, 4, 1] },
      ],
    },
    last: "Sow half the lettuce now and the other half three weeks later. You will eat salad for longer and throw less away.",
    next: ["compost", "slugs"],
  },
  {
    id: "shade",
    ask: "What grows in full shade?",
    hear: ["shade", "shady", "dark", "north", "wall", "tree", "trees"],
    first:
      "More than you would think, as long as you plant for leaves first and flowers second. These four look after themselves after one summer of watering.",
    figure: {
      kind: "list",
      rows: [
        { name: "Male fern", note: "Tall fronds, copes with dry soil", value: "1 m" },
        { name: "Hart’s tongue fern", note: "Glossy and green all winter", value: "50 cm" },
        { name: "Barrenwort", note: "Small yellow flowers in April", value: "30 cm" },
        { name: "Sweet woodruff", note: "White stars, spreads into a carpet", value: "20 cm" },
      ],
    },
    last: "Put the ferns at the back and let the woodruff run between them. A layer of leaf mould each autumn is all the feeding they need.",
    next: ["bees", "slugs"],
  },
  {
    id: "compost",
    ask: "How much compost do I need?",
    hear: ["compost", "soil", "mulch", "bags", "feed", "manure", "much"],
    first: "For one bed of 2.4 by 1.2 metres, a layer as deep as your thumb is long is plenty.",
    figure: {
      kind: "list",
      rows: [
        { name: "Bed", note: "2.4 m × 1.2 m", value: "2.88 m²" },
        { name: "Layer", note: "Spread on top, no digging", value: "5 cm" },
        { name: "Compost", note: "2.88 m² × 0.05 m", value: "144 litres" },
      ],
      total: ["Bags of 50 litres", "3"],
    },
    last: "Leave it on the surface and let the worms carry it down. Do the same again next March, and skip the spade altogether.",
    next: ["march", "bed"],
  },
  {
    id: "slugs",
    ask: "How do I keep slugs away?",
    hear: ["slug", "slugs", "snail", "snails", "pest", "pests", "eaten", "holes"],
    first:
      "You will never be rid of them, but you can make your lettuce the hardest meal in the garden. Do these in order.",
    figure: {
      kind: "list",
      rows: [
        {
          name: "Water in the morning",
          note: "Dry soil at night is hard to cross",
          value: "Daily",
        },
        { name: "Plant out bigger", note: "Wait until they have six leaves", value: "Once" },
        { name: "Lift the boards", note: "They hide under wood by day", value: "Weekly" },
        { name: "Go out with a torch", note: "An hour after dark, after rain", value: "Often" },
      ],
    },
    last: "A small pond helps more than any of it. Frogs move in by themselves, and they work nights.",
    next: ["bed", "shade"],
  },
  {
    id: "bees",
    ask: "Which flowers feed bees all year?",
    hear: ["bee", "bees", "flower", "flowers", "pollinator", "pollinators", "butterflies", "bloom"],
    first:
      "Aim for something open in every month from February to November. Five plants are enough to close the gaps.",
    figure: {
      kind: "months",
      keys: ["In flower"],
      rows: [
        { name: "Crocus", first: [1, 3] },
        { name: "Lungwort", first: [2, 5] },
        { name: "Chives", first: [4, 6] },
        { name: "Lavender", first: [5, 8] },
        { name: "Ivy", first: [8, 11] },
      ],
    },
    last: "Leave the ivy uncut until it has finished flowering. It is the last big meal before the cold.",
    next: ["shade", "march"],
  },
];

export const byId = (id: string) => answers.find((a) => a.id === id) as Answer;

/** Finds the answer that shares most words with a typed question. */
export function listenFor(text: string): Answer | null {
  const words: string[] = text.toLowerCase().match(/[a-z]+/g) ?? [];
  let best: Answer | null = null;
  let top = 0;
  for (const answer of answers) {
    if (answer.ask.toLowerCase() === text.trim().toLowerCase()) return answer;
    const score = answer.hear.filter((w) => words.includes(w)).length;
    if (score > top) {
      top = score;
      best = answer;
    }
  }
  return best;
}
