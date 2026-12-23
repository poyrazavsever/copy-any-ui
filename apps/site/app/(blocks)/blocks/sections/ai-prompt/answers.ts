export type Answer = {
  ask: string;
  reply: string;
  card: string;
  /** Start and end label under the bars. */
  scale: [string, string];
  /** Name, then where its bar starts and ends as a share of the scale. */
  rows: [string, number, number][];
};

export const answers: Answer[] = [
  {
    ask: "What can I grow on a north-facing balcony?",
    reply:
      "Plenty, as long as you plant for leaves and not flowers. Ferns and heuchera are happy without direct sun, and ivy covers the railing all year. Use deep pots, since shallow ones dry out in the wind.",
    card: "A shady balcony, month by month",
    scale: ["January", "December"],
    rows: [
      ["Hart’s tongue fern", 0.25, 0.9],
      ["Heuchera", 0.33, 0.83],
      ["Ivy", 0, 1],
    ],
  },
  {
    ask: "Why are my tomato leaves curling?",
    reply:
      "If they curl upwards and stay green, it is most likely heat and uneven watering. Water deeply at the roots every other morning, stop pruning for now, and give the plants some shade after noon.",
    card: "Two weeks to flat leaves",
    scale: ["Today", "Day 14"],
    rows: [
      ["Water at the roots", 0, 1],
      ["Shade after noon", 0, 0.55],
      ["Start pruning again", 0.72, 1],
    ],
  },
  {
    ask: "Plan a bed that flowers from spring to October",
    reply:
      "Four plants can hand over to each other. Tulips open the season, alliums follow, salvia carries the summer, and asters finish in October. Plant the bulbs in autumn and the rest in May.",
    card: "One bed, eight months",
    scale: ["March", "October"],
    rows: [
      ["Tulips", 0.1, 0.33],
      ["Alliums", 0.27, 0.5],
      ["Salvia", 0.42, 0.82],
      ["Asters", 0.7, 1],
    ],
  },
];

/** Shown for anything typed by hand. Swap this for a real call. */
export const fallback: Omit<Answer, "ask"> = {
  reply:
    "Start with the light. Count the hours of direct sun on the spot, then feel how fast the soil dries after rain. Those two answers rule out most of the wrong plants before you buy one.",
  card: "Your first month",
  scale: ["Week 1", "Week 4"],
  rows: [
    ["Watch the light", 0, 0.3],
    ["Feed the soil", 0.22, 0.6],
    ["Plant and water", 0.55, 1],
  ],
};
