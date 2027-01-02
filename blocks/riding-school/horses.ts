export type Horse = {
  name: string;
  /** Hands, then inches after the point: 15.2 is 15 hands and 2 inches. */
  hands: string;
  kind: string;
  temper: string;
  suits: string;
  /** Most we let this horse carry, rider dressed to ride. */
  carries: number;
  coat: Record<`--${string}`, string>;
};

const coat = (
  main: string,
  far: string,
  hair: string,
  low: string,
  muzzle: string,
  extra: Record<`--${string}`, string> = {},
) => ({
  "--coat": main,
  "--coat-far": far,
  "--hair": hair,
  "--low": low,
  "--low-far": far,
  "--muzzle": muzzle,
  "--blaze": "0",
  "--sock-one": "0",
  "--sock-two": "0",
  "--patch": "0",
  ...extra,
});

export const HORSES: Horse[] = [
  {
    name: "Pickle",
    hands: "11.2",
    kind: "Dun pony",
    temper: "Unhurried. Will stop for a dandelion and will not apologise.",
    suits: "Small children on the lead rein",
    carries: 35,
    coat: coat("#c9a266", "#a17d47", "#3d3028", "#5a4534", "#5a4534"),
  },
  {
    name: "Tansy",
    hands: "12.3",
    kind: "Grey mare",
    temper: "Gentle and a little shy. Likes a quiet voice and a scratch on the neck.",
    suits: "Children taking their first steps alone",
    carries: 45,
    coat: coat("#d5dade", "#a9b1b9", "#8d97a2", "#9aa3ac", "#77818c"),
  },
  {
    name: "Bramble",
    hands: "13.2",
    kind: "Bay pony",
    temper: "Quick on her feet and always first at the gate.",
    suits: "Young riders who can already trot",
    carries: 57,
    coat: coat("#7c4327", "#572c19", "#231a1a", "#2a1f1f", "#33231f", { "--sock-one": "1" }),
  },
  {
    name: "Juniper",
    hands: "14.1",
    kind: "Palomino mare",
    temper: "Smooth to sit on. Forgives a wobbly leg, not a tight rein.",
    suits: "Teenagers and light adults learning to canter",
    carries: 67,
    coat: coat("#d99f4e", "#b07a30", "#f5ead0", "#d99f4e", "#b98a5c", {
      "--low-far": "#b07a30",
      "--blaze": "1",
    }),
  },
  {
    name: "Marlow",
    hands: "14.3",
    kind: "Skewbald cob",
    temper: "Broad as a sofa and about as easily startled.",
    suits: "Nervous adults in their first hour",
    carries: 82,
    coat: coat("#9a5a35", "#74401f", "#efe9e0", "#efe9e0", "#b08a78", {
      "--low-far": "#cfc8bd",
      "--patch": "1",
      "--blaze": "1",
      "--sock-one": "1",
      "--sock-two": "1",
    }),
  },
  {
    name: "Conker",
    hands: "15.2",
    kind: "Chestnut gelding",
    temper: "Steady, kind and fond of routine. The horse at the top of this page.",
    suits: "Anyone moving from walk to trot",
    carries: 85,
    coat: coat("#a44e28", "#7a3417", "#6b2a12", "#9a4723", "#7d3d26", {
      "--low-far": "#723015",
      "--blaze": "1",
      "--sock-one": "1",
    }),
  },
  {
    name: "Sable",
    hands: "16.0",
    kind: "Black mare",
    temper: "Listens to the smallest shift of your seat, so sit quietly.",
    suits: "Riders who canter in balance",
    carries: 88,
    coat: coat("#34363f", "#22232a", "#17181d", "#2a2b33", "#1d1e24"),
  },
  {
    name: "Atlas",
    hands: "16.3",
    kind: "Dark bay gelding",
    temper: "A long stride, a big heart and no interest in hurrying home.",
    suits: "Tall riders and the long way over the hill",
    carries: 95,
    coat: coat("#5b3425", "#3f2218", "#1b1516", "#211919", "#2b1d1a", {
      "--sock-one": "1",
      "--sock-two": "1",
    }),
  },
];

/** One hand is four inches, one inch is 2.54 cm. */
export function centimetres(hands: string) {
  const [whole, inches] = hands.split(".").map(Number);
  return Math.round((whole * 4 + inches) * 2.54);
}
