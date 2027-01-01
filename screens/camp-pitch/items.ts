export type Item = {
  name: string;
  /** How many for two people and for four. */
  two: number;
  four: number;
  rain?: boolean;
  /** The hut lends it for free. */
  hut?: boolean;
};

export const ITEMS: Item[] = [
  { name: "Tent", two: 1, four: 2 },
  { name: "Sleeping bags", two: 2, four: 4 },
  { name: "Mats", two: 2, four: 4 },
  { name: "Mallet", two: 1, four: 1, hut: true },
  { name: "Stove", two: 1, four: 1, hut: true },
  { name: "Gas", two: 1, four: 2 },
  { name: "Cups and plates", two: 2, four: 4 },
  { name: "Water can", two: 1, four: 1, hut: true },
  { name: "Head torches", two: 2, four: 4 },
  { name: "Towels", two: 2, four: 4 },
  { name: "Tarp", two: 1, four: 1, rain: true, hut: true },
  { name: "Rain jackets", two: 2, four: 4, rain: true },
  { name: "Dry socks", two: 2, four: 4, rain: true },
];
