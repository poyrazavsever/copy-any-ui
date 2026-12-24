export type Need = "Health" | "Warmth" | "Rest";
export type Step = { text: string; of: number };
export type Quest = {
  id: string;
  title: string;
  note: string;
  steps: Step[];
  xp: number;
  gives: [Need, number];
  /** Where it happens, a key of the places on the map. */
  place: string;
};

const one = (text: string, of = 1): Step => ({ text, of });

export const first: Quest[] = [
  {
    id: "roof",
    title: "A roof before snow",
    note: "Four walls are up. The rest is weather.",
    steps: [
      one("Cut ash beams, straight ones", 3),
      one("Find somebody who owns a ladder and will lend it twice"),
      one("Nail down the last slates"),
    ],
    xp: 120,
    gives: ["Rest", 24],
    place: "house",
  },
  {
    id: "ferry",
    title: "Planks for Alder",
    note: "He pays in soup, which is better than coin.",
    steps: [one("Carry planks down to the ferry", 4), one("Stay for the soup")],
    xp: 80,
    gives: ["Health", 18],
    place: "ferry",
  },
  {
    id: "tower",
    title: "Light the north tower",
    note: "Nobody has been up since the bell fell.",
    steps: [
      one("Borrow lamp oil from the mill"),
      one("Climb it before dark"),
      one("Keep the fire going until you can see the coast"),
    ],
    xp: 160,
    gives: ["Warmth", 30],
    place: "tower",
  },
  {
    id: "well",
    title: "The well that hums",
    note: "It is not the wind. I asked the wind.",
    steps: [one("Listen at noon"), one("Listen again at midnight"), one("Write down the tune")],
    xp: 90,
    gives: ["Rest", 10],
    place: "well",
  },
  {
    id: "marsh",
    title: "Letters over the marsh",
    note: "Walk on the pale grass. Only the pale grass.",
    steps: [one("Collect the letters in Sedge", 5), one("Cross at low water"), one("Knock twice")],
    xp: 110,
    gives: ["Health", 8],
    place: "marsh",
  },
];

export const spare = ["pass", "quarry"];
export const LEVEL = 500;
export const start = { level: 4, xp: 310, day: 12, needs: { Health: 68, Warmth: 44, Rest: 58 } };
export const skies = [
  "Dusk",
  "Low cloud",
  "Sleet",
  "Clear, cold",
  "First snow",
  "Deep snow",
  "Thaw",
];
