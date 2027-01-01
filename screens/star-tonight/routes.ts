import type { StarId } from "./stars";

export type Route = {
  id: "pole" | "sirius";
  name: string;
  /** Hours between which all its stars stand well over the horizon. */
  from: number;
  to: number;
  /** The figure you begin with. */
  lines: StarId[][];
  /** The two stars that point the way, and the star they point at. */
  from1: StarId;
  from2: StarId;
  goal: StarId;
  goalName: string;
  names: Partial<Record<StarId, string>>;
  /** The way from the second star on is this many times the step between the two. */
  times: number;
  steps: [string, string, string];
};

export const ROUTES: Route[] = [
  {
    id: "pole",
    name: "Pole star",
    from: 18 * 60,
    to: 30 * 60,
    lines: [["alkaid", "mizar", "alioth", "megrez", "phecda", "merak", "dubhe", "megrez"]],
    from1: "merak",
    from2: "dubhe",
    goal: "polaris",
    goalName: "Pole star",
    names: { merak: "Merak", dubhe: "Dubhe" },
    times: 5,
    steps: [
      "Find the Plough: seven stars, like a pan with a bent handle.",
      "Go to the end without the handle. From Merak look to Dubhe.",
      "Go on the same way, five times as far. That is the Pole star, due north.",
    ],
  },
  {
    id: "sirius",
    name: "Sirius",
    from: 20 * 60 + 30,
    to: 27 * 60,
    lines: [
      ["betelgeuse", "bellatrix", "mintaka", "rigel", "saiph", "alnitak", "betelgeuse"],
      ["mintaka", "alnilam", "alnitak"],
    ],
    from1: "mintaka",
    from2: "alnitak",
    goal: "sirius",
    goalName: "Sirius",
    names: { mintaka: "Belt" },
    times: 8,
    steps: [
      "Find Orion: two bright stars above, two below, three close together between them.",
      "Those three are the belt. Follow it down to the left.",
      "Go on for about eight belts. The brightest star of the night sky is Sirius.",
    ],
  },
];
