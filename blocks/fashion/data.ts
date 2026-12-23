export type Cut = "vest" | "jacket" | "long" | "shell";
export const cuts: Record<
  Cut,
  {
    name: string;
    what: string;
    group: string;
    price: number;
    w: number;
    h: number;
    tones: [string, string][];
  }
> = {
  vest: {
    name: "Dunlin",
    what: "Down vest",
    group: "Vests",
    price: 240,
    w: 700,
    h: 1101,
    tones: [
      ["ice", "Ice"],
      ["navy", "Navy"],
    ],
  },
  jacket: {
    name: "Guillemot",
    what: "Down jacket",
    group: "Jackets",
    price: 520,
    w: 1100,
    h: 994,
    tones: [
      ["silver", "Silver"],
      ["steel", "Steel"],
      ["navy", "Navy"],
    ],
  },
  long: {
    name: "Eider",
    what: "Long down coat",
    group: "Coats",
    price: 740,
    w: 1100,
    h: 1180,
    tones: [
      ["white", "White"],
      ["steel", "Steel"],
    ],
  },
  shell: {
    name: "Kittiwake",
    what: "Hooded storm shell",
    group: "Shells",
    price: 420,
    w: 1000,
    h: 837,
    tones: [
      ["mist", "Mist"],
      ["navy", "Navy"],
    ],
  },
};
export const swatch: Record<string, string> = {
  ice: "var(--tone-ice)",
  navy: "var(--tone-navy)",
  silver: "var(--tone-silver)",
  steel: "var(--tone-steel)",
  white: "var(--tone-white)",
  mist: "var(--tone-mist)",
};
export const src = (cut: Cut, tone: string) => `/blocks/fashion/${cut}-${tone}.webp`;

export const weathers = [
  {
    cut: "vest" as Cut,
    temp: "0°",
    say: "zero degrees",
    word: "Harbour day",
    wind: "4 m/s",
    loft: 24,
  },
  {
    cut: "jacket" as Cut,
    temp: "−20°",
    say: "minus twenty",
    word: "Inland frost",
    wind: "11 m/s",
    loft: 52,
  },
  {
    cut: "long" as Cut,
    temp: "−40°",
    say: "minus forty",
    word: "Polar night",
    wind: "24 m/s",
    loft: 80,
  },
];

/** The wall: one entry per tile, colourways hang side by side. */
export const wall: [Cut, string][] = [
  ["vest", "ice"],
  ["jacket", "silver"],
  ["jacket", "navy"],
  ["long", "white"],
  ["jacket", "steel"],
  ["shell", "navy"],
  ["vest", "navy"],
  ["long", "steel"],
];
export const groups = ["All", "Vests", "Jackets", "Coats", "Shells"];
export const sizes = ["S", "M", "L", "XL"];
export const euro = (n: number) => `€${n.toLocaleString("en-GB")}`;
