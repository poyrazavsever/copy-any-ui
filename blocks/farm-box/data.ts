export type VegId =
  | "carrot"
  | "red-onion"
  | "kale"
  | "courg"
  | "tomato"
  | "vine"
  | "onion"
  | "pod"
  | "corn"
  | "brocc"
  | "squash"
  | "radish"
  | "potato"
  | "cuke";

/** One picture in a heap: how far from the middle, how wide, how turned. All in parts of a cell. */
export type Piece = { id: string; x: number; y: number; w: number; turn: number };

export type Veg = {
  id: VegId;
  name: string;
  amount: string;
  src: string;
  shadow: string;
  width: number;
  height: number;
  heap: Piece[];
  /** Months (1 to 12) in which it comes off the field, and months in which it comes from the store. */
  fresh: number[];
  stored: number[];
};

const heap = (...pieces: [number, number, number, number][]): Piece[] =>
  pieces.map(([x, y, w, turn], i) => ({ id: "abcd"[i], x, y, w, turn }));

export const VEG: Veg[] = [
  {
    id: "carrot",
    name: "Carrots",
    amount: "1 kg",
    src: "/blocks/farm-box/carrot.webp",
    shadow: "/blocks/farm-box/carrot-sh.webp",
    width: 520,
    height: 328,
    heap: heap([0.04, -0.15, 1.24, -12], [-0.05, 0.03, 1.28, 2], [0.02, 0.2, 1.24, -6]),
    fresh: [6, 7, 8, 9, 10, 11],
    stored: [12, 1, 2, 3],
  },
  {
    id: "tomato",
    name: "Tomatoes",
    amount: "750 g",
    src: "/blocks/farm-box/tomato.webp",
    shadow: "/blocks/farm-box/tomato-sh.webp",
    width: 440,
    height: 435,
    heap: heap([-0.27, -0.16, 0.66, 20], [0.3, -0.2, 0.62, 140], [0.04, 0.26, 0.7, -35]),
    fresh: [7, 8, 9, 10],
    stored: [],
  },
  {
    id: "kale",
    name: "Kale",
    amount: "a big bunch",
    src: "/blocks/farm-box/kale.webp",
    shadow: "/blocks/farm-box/kale-sh.webp",
    width: 445,
    height: 520,
    heap: heap([0.02, 0, 1.18, 14]),
    fresh: [9, 10, 11, 12, 1, 2, 3, 4],
    stored: [],
  },
  {
    id: "courg",
    name: "Courgettes",
    amount: "three",
    src: "/blocks/farm-box/courg.webp",
    shadow: "/blocks/farm-box/courg-sh.webp",
    width: 520,
    height: 336,
    heap: heap([0, -0.2, 1.1, 8], [0.03, 0, 1.12, 2], [-0.02, 0.19, 1.06, -4]),
    fresh: [6, 7, 8, 9, 10],
    stored: [],
  },
  {
    id: "potato",
    name: "Red potatoes",
    amount: "1.5 kg",
    src: "/blocks/farm-box/potato.webp",
    shadow: "/blocks/farm-box/potato-sh.webp",
    width: 400,
    height: 299,
    heap: heap(
      [-0.3, -0.24, 0.66, 10],
      [0.28, -0.26, 0.68, 165],
      [-0.24, 0.2, 0.7, -30],
      [0.27, 0.2, 0.66, 40],
    ),
    fresh: [6, 7, 8, 9, 10],
    stored: [11, 12, 1, 2, 3, 4, 5],
  },
  {
    id: "corn",
    name: "Sweetcorn",
    amount: "three cobs",
    src: "/blocks/farm-box/corn.webp",
    shadow: "/blocks/farm-box/corn-sh.webp",
    width: 296,
    height: 520,
    heap: heap([-0.24, -0.04, 0.58, -16], [0.02, -0.02, 0.58, 4], [0.28, 0, 0.56, 20]),
    fresh: [8, 9, 10],
    stored: [],
  },
  {
    id: "onion",
    name: "Onions",
    amount: "750 g",
    src: "/blocks/farm-box/onion.webp",
    shadow: "/blocks/farm-box/onion-sh.webp",
    width: 384,
    height: 440,
    heap: heap([-0.25, -0.16, 0.62, -20], [0.28, -0.12, 0.6, 60], [0.02, 0.19, 0.6, 190]),
    fresh: [7, 8, 9],
    stored: [10, 11, 12, 1, 2, 3, 4],
  },
  {
    id: "squash",
    name: "Squash",
    amount: "one, 1.2 kg",
    src: "/blocks/farm-box/squash.webp",
    shadow: "/blocks/farm-box/squash-sh.webp",
    width: 475,
    height: 520,
    heap: heap([0, -0.02, 1, -18]),
    fresh: [9, 10],
    stored: [11, 12, 1, 2],
  },
  {
    id: "brocc",
    name: "Broccoli",
    amount: "two heads",
    src: "/blocks/farm-box/brocc.webp",
    shadow: "/blocks/farm-box/brocc-sh.webp",
    width: 520,
    height: 387,
    heap: heap([-0.1, -0.12, 1.02, -14], [0.1, 0.12, 1.02, 18]),
    fresh: [6, 7, 8, 9, 10],
    stored: [],
  },
  {
    id: "radish",
    name: "Radishes",
    amount: "a bunch",
    src: "/blocks/farm-box/radish.webp",
    shadow: "/blocks/farm-box/radish-sh.webp",
    width: 382,
    height: 420,
    heap: heap([-0.2, -0.06, 0.7, 0], [0.22, 0.08, 0.68, 100]),
    fresh: [4, 5, 6, 7, 8, 9, 10],
    stored: [],
  },
  {
    id: "cuke",
    name: "Cucumbers",
    amount: "two",
    src: "/blocks/farm-box/cuke.webp",
    shadow: "/blocks/farm-box/cuke-sh.webp",
    width: 520,
    height: 494,
    heap: heap([0, 0, 1.06, 24]),
    fresh: [6, 7, 8, 9],
    stored: [],
  },
  {
    id: "vine",
    name: "Cherry tomatoes",
    amount: "400 g",
    src: "/blocks/farm-box/vine.webp",
    shadow: "/blocks/farm-box/vine-sh.webp",
    width: 520,
    height: 342,
    heap: heap([-0.04, -0.16, 1.12, 8], [0.06, 0.2, 1.1, 172]),
    fresh: [7, 8, 9, 10],
    stored: [],
  },
  {
    id: "red-onion",
    name: "Red onions",
    amount: "500 g",
    src: "/blocks/farm-box/red-onion.webp",
    shadow: "/blocks/farm-box/red-onion-sh.webp",
    width: 399,
    height: 460,
    heap: heap([-0.24, -0.1, 0.68, -24], [0.26, 0.02, 0.68, 150], [0, 0.26, 0.64, 70]),
    fresh: [7, 8, 9],
    stored: [10, 11, 12, 1, 2, 3, 4],
  },
  {
    id: "pod",
    name: "Peas",
    amount: "500 g",
    src: "/blocks/farm-box/pod.webp",
    shadow: "/blocks/farm-box/pod-sh.webp",
    width: 520,
    height: 326,
    heap: heap([-0.08, -0.14, 1, -10], [0.1, 0.18, 1, 14]),
    fresh: [6, 7],
    stored: [],
  },
];

export const vegOf = (id: VegId) => VEG.find((v) => v.id === id) ?? VEG[0];

/** What is ready in the second week of September, in the order we pack it. */
export const SEPTEMBER: VegId[] = [
  "carrot",
  "tomato",
  "kale",
  "potato",
  "corn",
  "courg",
  "onion",
  "squash",
  "radish",
  "brocc",
  "cuke",
  "vine",
  "red-onion",
];
export const MOST_SWAPS = 3;

export type Size = {
  id: "small" | "middle" | "large";
  name: string;
  kinds: number;
  price: number;
  who: string;
};
export const SIZES: Size[] = [
  { id: "small", name: "Small", kinds: 6, price: 14, who: "one or two who cook now and then" },
  { id: "middle", name: "Middle", kinds: 8, price: 19, who: "two or three, most evenings" },
  { id: "large", name: "Large", kinds: 10, price: 25, who: "four and a soup on Sunday" },
];

export const THURSDAYS = ["9 Sep", "16 Sep", "23 Sep", "30 Sep"];

export const MONTHS = [
  ["January", "Frost on the kale makes it sweet. The rest sleeps in the barn in sand and straw."],
  ["February", "Kale again. We know. Send us your soup."],
  ["March", "The last carrots out of the sand, and the first seeds on the kitchen window."],
  ["April", "Kale goes to flower, radishes hurry. The store is nearly empty."],
  ["May", "The hungry gap: winter is eaten up and summer is ankle high. No box for two weeks."],
  ["June", "Everything at once. New potatoes, and peas that rarely reach the kitchen."],
  ["July", "The first tomato. We cut it into four and stop work for a minute."],
  ["August", "Corn in the morning, courgettes you swear were smaller yesterday."],
  ["September", "The fullest month. Summer is still here and the squash has come in."],
  ["October", "Squash on every window sill. The last tomatoes before the first cold night."],
  ["November", "Carrots from wet ground, kale, and the barn doors shut behind the onions."],
  ["December", "Short days. The box is heavy and mostly round."],
].map(([name, text], i) => ({ id: i + 1, name, text }));

export type Place = { code: string; name: string; when: string; note: string };
export const PLACES: Place[] = [
  {
    code: "OB1",
    name: "Osterby",
    when: "Thursday, 17:00 to 20:00",
    note: "By cargo bike. Still warm from the field, some weeks.",
  },
  {
    code: "OB2",
    name: "Little Osterby and the mill",
    when: "Thursday, 18:00 to 21:00",
    note: "We leave it in the porch and take last week's crate.",
  },
  {
    code: "OB4",
    name: "The coast road",
    when: "Friday, 7:00 to 10:00",
    note: "Packed on Thursday, cool overnight, there for breakfast.",
  },
];
