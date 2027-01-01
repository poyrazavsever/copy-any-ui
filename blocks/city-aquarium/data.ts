export type AnimalId = "crab" | "seahorse" | "shark" | "lump" | "octopus" | "jelly";

export type Animal = {
  id: AnimalId;
  name: string;
  tank: string;
  /** Metres under the street. */
  down: number;
  fact: string;
  more: string;
  /** Feeding times in minutes after midnight. */
  fed: number[];
  food: string;
};

const at = (h: number, m = 0) => h * 60 + m;
export const clock = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;

export const ANIMALS: Animal[] = [
  {
    id: "crab",
    name: "Hermit crab",
    tank: "Harbour tank",
    down: 0,
    fact: "It wears somebody else's house.",
    more: "The back half of a hermit crab is soft, so it lives in an empty snail shell and moves to a larger one as it grows. We keep spare shells in the sand.",
    fed: [at(11, 15)],
    food: "chopped mussel",
  },
  {
    id: "seahorse",
    name: "Seahorse",
    tank: "Seagrass",
    down: 3,
    fact: "The father has the babies.",
    more: "She lays the eggs in a pouch on his belly and he carries them until they hatch. A seahorse has no stomach, so it eats little and nearly all day.",
    fed: [at(10), at(13), at(16)],
    food: "tiny live shrimp",
  },
  {
    id: "shark",
    name: "Small-spotted catshark",
    tank: "Long tank",
    down: 3,
    fact: "A shark, and shorter than your arm span.",
    more: "It spends the day lying on the sand. Its eggs sit in leathery cases, the mermaid's purses you find on the beach. Look for the two on the left wall.",
    fed: [at(13, 30)],
    food: "squid and sprats",
  },
  {
    id: "lump",
    name: "Lumpsucker",
    tank: "Cold corner",
    down: 6,
    fact: "Built like a ball, holds on like a magnet.",
    more: "The fins under its belly have grown into a sucker. In spring the male turns red, sticks to a rock and guards the eggs for weeks.",
    fed: [at(12)],
    food: "krill",
  },
  {
    id: "octopus",
    name: "Common octopus",
    tank: "The cave",
    down: 6,
    fact: "Three hearts, and blue blood.",
    more: "Most of its nerve cells are in its arms, so an arm can taste and feel its way around while the rest looks at you. It may be out, it may be a stone.",
    fed: [at(14, 30)],
    food: "a crab in a screw-top jar",
  },
  {
    id: "jelly",
    name: "Moon jelly",
    tank: "The deep room",
    down: 9,
    fact: "No brain, no heart, no bones.",
    more: "It is about ninety-five percent water. The four rings are where its eggs or sperm are made. The tank is round, so that nobody gets stuck in a corner.",
    fed: [at(10, 30), at(15, 30)],
    food: "brine shrimp, a cloud of them",
  },
];

export const FEEDS = ANIMALS.flatMap((a) =>
  a.fed.map((time) => ({ id: `${a.id}-${time}`, time, animal: a })),
).sort((a, b) => a.time - b.time);

export const PRICE = { adult: 14, child: 9, family: 39 };
/** One family ticket lets in two adults and up to three children. */
const FAMILY = { adults: 2, children: 3 };

export type Bill = {
  families: number;
  adults: number;
  children: number;
  total: number;
  plain: number;
};

/** The cheapest mix of family and single tickets. */
export function billFor(adults: number, children: number): Bill {
  const plain = adults * PRICE.adult + children * PRICE.child;
  let best: Bill = { families: 0, adults, children, total: plain, plain };
  for (let f = 1; f <= 3; f++) {
    const a = Math.max(0, adults - f * FAMILY.adults);
    const c = Math.max(0, children - f * FAMILY.children);
    const total = f * PRICE.family + a * PRICE.adult + c * PRICE.child;
    if (total < best.total) best = { families: f, adults: a, children: c, total, plain };
  }
  return best;
}

export const ARRIVALS = [at(10), at(11), at(12), at(13), at(14), at(15)];
