// Cut-outs and photos, all from Unsplash. Most cut-outs are by Mockup Graphics.
// kale: 1702487993412-3328f996b765
// broccleaf: 1615485021022-dec8994adeba
// brocc: 1615485291234-9d694218aeb3
// onion: 1587735243474-5426387356db
// aub: 1615484477201-9f4953340fab
// pod: 1587411768345-867e228218c8
// pea: 1587735243475-46f39636076a
// vine: 1587411768515-eeac0647deed
// squash: 1615485020845-601a6d2971a5
// corn: 1615485291262-eee9f6529056
// courg: 1583118208563-1654aa5caa31
// beet: 1587486912758-4367d2015d6c
// cuke: 1587411768638-ec71f8e33b78
// lemon: 1587049300929-3d2195b7e5f8
// tomato: 1587049668380-64cc7ede130b
// radish: 1615486171756-90eed2c26961
// orpep: 1563565375-f3fdfdbefa83
// redp2: 1563565375-f3fdfdbefa83
// carrot: 1589927986089-35812388d1f4
// leaf: 1587131766835-e5dfaf70ea20
// plum: 1587334274535-5f82e7e55dc0
// lentil: 1615485500551-a968b29b07fa
// eggs: 1587486913049-53fc88980cfc
// marrow: 1615485499978-1279c3d6302f
// potato: 1587334274084-2def9f57bd27
// peach: 1615484477915-040a4c70c0cd
// straw: 1576561601677-ac33c580a70b
// onions: 1587049633312-d628ae50a8ae
// mung: 1615485500710-aa71300612aa
// pear: 1615484477778-ca3b77940c25
// pumpkin: 1615485290885-c7273a06c79e
// c-veg: 1471193945509-9ad0617afabf
// c-beans: 1599249478506-ae175f801b1e
// c-fruit: 1568584711611-4dfa4cd196f1
// c-leaf: 1549736624-81a2ca809ad7
// c-eggs: 1701252776710-d81bfd7a5806
// stall: 1591586116988-62fe65164f8d

/** Natural size of every cut-out. */
export const size: Record<string, [number, number]> = {
  kale: [650, 760],
  broccleaf: [720, 628],
  brocc: [640, 476],
  onion: [384, 440],
  aub: [640, 403],
  pod: [520, 326],
  pea: [270, 560],
  vine: [600, 395],
  squash: [475, 520],
  corn: [353, 620],
  courg: [620, 401],
  beet: [399, 460],
  cuke: [560, 532],
  lemon: [320, 360],
  tomato: [440, 435],
  radish: [382, 420],
  orpep: [433, 460],
  redp2: [452, 460],
  carrot: [760, 480],
  leaf: [420, 329],
  plum: [420, 250],
  lentil: [397, 400],
  eggs: [420, 356],
  marrow: [420, 134],
  potato: [400, 299],
  peach: [420, 304],
  straw: [360, 347],
  onions: [420, 342],
  mung: [391, 400],
  pear: [274, 400],
  pumpkin: [401, 440],
};

export type Kind = "Vegetables" | "Fruit" | "Greens" | "Beans" | "Eggs";
export type Product = { id: string; name: string; unit: string; price: number; kind: Kind };

/** The first eight are this week's picks. */
export const products: Product[] = [
  { id: "plum", name: "Vine tomatoes", unit: "500 g", price: 2.4, kind: "Vegetables" },
  { id: "aub", name: "Aubergine", unit: "each", price: 1.3, kind: "Vegetables" },
  { id: "lentil", name: "Red lentils", unit: "500 g", price: 2.1, kind: "Beans" },
  { id: "eggs", name: "Hen eggs", unit: "six", price: 2.6, kind: "Eggs" },
  { id: "marrow", name: "Courgettes", unit: "three", price: 1.8, kind: "Vegetables" },
  { id: "potato", name: "Red potatoes", unit: "1 kg", price: 1.4, kind: "Vegetables" },
  { id: "peach", name: "Peaches", unit: "four", price: 2.9, kind: "Fruit" },
  { id: "corn", name: "Sweetcorn", unit: "each", price: 0.8, kind: "Vegetables" },
  { id: "kale", name: "Curly kale", unit: "300 g", price: 1.7, kind: "Greens" },
  { id: "brocc", name: "Broccoli", unit: "one head", price: 1.6, kind: "Greens" },
  { id: "straw", name: "Strawberries", unit: "400 g", price: 3.2, kind: "Fruit" },
  { id: "onions", name: "Brown onions", unit: "1 kg", price: 1.1, kind: "Vegetables" },
  { id: "mung", name: "Mung beans", unit: "500 g", price: 2.3, kind: "Beans" },
  { id: "pear", name: "Red pears", unit: "four", price: 2.2, kind: "Fruit" },
  { id: "cuke", name: "Ridge cucumbers", unit: "two", price: 1.5, kind: "Greens" },
  { id: "pumpkin", name: "Gold melon", unit: "each", price: 3.5, kind: "Fruit" },
];

export const kinds: { kind: Kind; photo: string; title: string; text: string; alt: string }[] = [
  {
    kind: "Vegetables",
    photo: "c-veg",
    title: "Vegetables",
    text: "Roots, tomatoes, corn while it lasts.",
    alt: "Bunches of carrots on a wooden stall",
  },
  {
    kind: "Beans",
    photo: "c-beans",
    title: "Beans and lentils",
    text: "Weighed out by the scoop.",
    alt: "Mixed dried beans",
  },
  {
    kind: "Fruit",
    photo: "c-fruit",
    title: "Fruit",
    text: "Ripe today, not next Friday.",
    alt: "Ripe peaches",
  },
  {
    kind: "Greens",
    photo: "c-leaf",
    title: "Greens",
    text: "Cut in the morning, still squeaky.",
    alt: "Heads of green lettuce",
  },
  {
    kind: "Eggs",
    photo: "c-eggs",
    title: "Eggs",
    text: "Ninety hens in Huby, all outdoors.",
    alt: "Brown eggs in a wicker basket",
  },
];

/** Hero vegetables: id, middle x and y and width as parts of the panel, rest angle. */
export const around: [string, number, number, number, number][] = [
  ["kale", 0.065, 0.17, 0.25, -24],
  ["carrot", 0.335, -0.015, 0.25, 38],
  ["radish", 0.505, -0.02, 0.115, 200],
  ["aub", 0.68, 0.02, 0.2, 158],
  ["squash", 0.955, 0.03, 0.17, 24],
  ["pea", 0.845, 0.2, 0.082, 12],
  ["pod", 0.945, 0.37, 0.19, -52],
  ["broccleaf", 0.055, 0.66, 0.225, 28],
  ["onion", 0.165, 0.95, 0.135, 12],
  ["vine", 0.925, 0.71, 0.21, 196],
  ["courg", 0.325, 1, 0.21, -8],
  ["leaf", 0.235, 0.83, 0.1, -96],
  ["cuke", 0.49, 1.05, 0.165, 24],
  ["redp2", 0.635, 0.985, 0.125, -82],
  ["orpep", 0.755, 0.965, 0.13, 30],
];

export const growers = [
  { what: "Tomatoes and cucumbers", who: "Howe Hill Glass, Stillington", miles: 9 },
  { what: "Kale, broccoli, roots", who: "Pat Lund, Elvington", miles: 7 },
  { what: "Eggs", who: "Ninety hens at Huby", miles: 10 },
  { what: "Pears and melons", who: "Walled garden, Bishopthorpe", miles: 3 },
];

export type Box = "Small" | "Medium" | "Large";
export const boxes: Record<Box, { price: number; text: string; count: number }> = {
  Small: { price: 14, text: "Seven kinds, for one or two", count: 6 },
  Medium: { price: 19, text: "Ten kinds, for a family of three", count: 9 },
  Large: { price: 26, text: "Fourteen kinds, for a full table", count: 13 },
};

/** The pile in the delivery crate: id, x and y as parts of the crate width, width, angle. Back first. */
export const heap: [string, number, number, number, number][] = [
  ["broccleaf", 0.2, -0.2, 0.36, -10],
  ["corn", 0.76, -0.23, 0.2, 18],
  ["redp2", 0.53, -0.18, 0.24, 8],
  ["squash", 0.34, -0.1, 0.27, -6],
  ["aub", 0.72, -0.07, 0.38, -150],
  ["tomato", 0.53, -0.03, 0.2, 10],
  ["kale", 0.12, -0.08, 0.28, 16],
  ["orpep", 0.83, -0.1, 0.22, 24],
  ["lemon", 0.42, 0.01, 0.15, 30],
  ["courg", 0.3, -0.31, 0.34, -40],
  ["brocc", 0.56, -0.36, 0.3, 6],
  ["beet", 0.9, -0.24, 0.18, 24],
  ["pod", 0.42, -0.25, 0.24, 28],
];

export const pounds = (n: number) => `£${n.toFixed(2)}`;
