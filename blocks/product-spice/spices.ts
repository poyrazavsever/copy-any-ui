/* The shelf, the ready blends, and everything that is worked out from a mix. */

export type Kind = "powder" | "seed" | "ball" | "clove" | "bark" | "flake" | "chunk";
export const tastes = ["Heat", "Earthy", "Sweet", "Fresh", "Bitter"] as const;
export type Spice = {
  id: string;
  name: string;
  note: string;
  colour: string;
  kind: Kind;
  /** Pence for one gram. */
  pence: number;
  /** 0 to 10 in the order of `tastes`. */
  taste: [number, number, number, number, number];
};

export const spices: Spice[] = [
  {
    id: "turmeric",
    name: "Turmeric",
    note: "Earthy and warm, a little bitter. Colours everything it meets.",
    colour: "#e9a30c",
    kind: "powder",
    pence: 7,
    taste: [1, 9, 1, 1, 6],
  },
  {
    id: "paprika",
    name: "Paprika",
    note: "Sweet red pepper, round and mild. Burns easily, so go gently.",
    colour: "#c22a17",
    kind: "powder",
    pence: 8,
    taste: [1, 4, 7, 1, 2],
  },
  {
    id: "chilli",
    name: "Chilli",
    note: "Dried flakes with their seeds. Fruity first, then hot.",
    colour: "#dc4a21",
    kind: "flake",
    pence: 10,
    taste: [10, 1, 2, 2, 1],
  },
  {
    id: "pepper",
    name: "Black pepper",
    note: "Sharp and piney. Best when freshly ground.",
    colour: "#43363a",
    kind: "chunk",
    pence: 12,
    taste: [6, 4, 0, 4, 3],
  },
  {
    id: "cumin",
    name: "Cumin",
    note: "Nutty and deep. A short turn in a dry pan brings it out.",
    colour: "#a8783a",
    kind: "seed",
    pence: 8,
    taste: [1, 9, 1, 1, 4],
  },
  {
    id: "coriander",
    name: "Coriander",
    note: "The seed, not the leaf. Light, orange peel, a bit floral.",
    colour: "#d2ab6b",
    kind: "ball",
    pence: 7,
    taste: [0, 4, 4, 7, 1],
  },
  {
    id: "cardamom",
    name: "Cardamom",
    note: "Cool, lemony and sweet. A little goes far.",
    colour: "#93a83f",
    kind: "seed",
    pence: 22,
    taste: [1, 1, 6, 9, 2],
  },
  {
    id: "fennel",
    name: "Fennel",
    note: "Sweet aniseed. Good with fish, pork and orange.",
    colour: "#bcbf73",
    kind: "seed",
    pence: 8,
    taste: [0, 1, 8, 6, 1],
  },
  {
    id: "cinnamon",
    name: "Cinnamon",
    note: "Woody and sweet. As good with lamb as with apples.",
    colour: "#a65a2a",
    kind: "bark",
    pence: 9,
    taste: [1, 4, 8, 1, 3],
  },
  {
    id: "clove",
    name: "Clove",
    note: "Very strong and slightly numbing. Count them out.",
    colour: "#5a2f22",
    kind: "clove",
    pence: 16,
    taste: [3, 4, 4, 2, 7],
  },
];
export const spiceOf = (id: string) => spices.find((s) => s.id === id) ?? spices[0];

export const SLOTS = 5;
/** What the tin holds, in grams, and what it costs empty. */
export const TIN = { grams: 60, pence: 350 };

export type Part = { id: string; grams: number };
/** Five places in the tray. Each can hold one spice. */
export type Mix = (Part | null)[];

export const blends: { name: string; use: string; mix: Mix }[] = [
  {
    name: "Roast Roots",
    use: "For carrots, squash and beetroot",
    mix: [
      { id: "turmeric", grams: 14 },
      { id: "clove", grams: 5 },
      { id: "paprika", grams: 16 },
      { id: "cardamom", grams: 9 },
      null,
    ],
  },
  {
    name: "Night Oats",
    use: "For porridge, apples and rice",
    mix: [
      { id: "cinnamon", grams: 20 },
      { id: "cardamom", grams: 8 },
      { id: "fennel", grams: 6 },
      { id: "clove", grams: 3 },
      null,
    ],
  },
  {
    name: "Loud Beans",
    use: "For beans, eggs and the grill",
    mix: [
      { id: "paprika", grams: 14 },
      { id: "cumin", grams: 13 },
      { id: "chilli", grams: 9 },
      { id: "coriander", grams: 11 },
      { id: "pepper", grams: 5 },
    ],
  },
];

const parts = (mix: Mix) => mix.filter((p): p is Part => p !== null && p.grams > 0);
export const gramsOf = (mix: Mix) => parts(mix).reduce((sum, p) => sum + p.grams, 0);
export const priceOf = (mix: Mix) =>
  gramsOf(mix) === 0
    ? 0
    : TIN.pence + parts(mix).reduce((sum, p) => sum + p.grams * spiceOf(p.id).pence, 0);
export const pounds = (pence: number) => `£${(pence / 100).toFixed(2)}`;

/** Every taste as the average of the spices, by weight. */
export function tasteOf(mix: Mix) {
  const all = gramsOf(mix);
  return tastes.map((_, i) =>
    all === 0 ? 0 : parts(mix).reduce((sum, p) => sum + spiceOf(p.id).taste[i] * p.grams, 0) / all,
  );
}
export const heatWord = (heat: number) =>
  heat < 0.8 ? "no heat" : heat < 2 ? "mild" : heat < 3.5 ? "warm" : heat < 6 ? "hot" : "very hot";

export type Rgb = [number, number, number];
export const rgbOf = (hex: string): Rgb =>
  [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16)) as Rgb;
export const css = (c: Rgb) => `rgb(${c.map(Math.round).join(" ")})`;
export const blendOf = (a: Rgb, b: Rgb, t: number) => a.map((v, i) => v + (b[i] - v) * t) as Rgb;

/** The colour of the mix: light adds up, so the average is taken on linear values. */
export function colourOf(mix: Mix): Rgb {
  const all = gramsOf(mix);
  if (all === 0) return [255, 255, 255];
  return [0, 1, 2].map((i) => {
    const light = parts(mix).reduce(
      (sum, p) => sum + (rgbOf(spiceOf(p.id).colour)[i] / 255) ** 2.2 * p.grams,
      0,
    );
    return (light / all) ** (1 / 2.2) * 255;
  }) as Rgb;
}
