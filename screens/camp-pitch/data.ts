export type Want = "shade" | "tap" | "lake";

export type Pitch = {
  number: number;
  /** The middle of the pitch on the map. See plan.ts for the map. */
  x: number;
  y: number;
  /** Who sleeps there. Nobody: it is free. */
  guest?: string;
  /** Metres: wide, deep. */
  size: [number, number];
  /** Euros a night. */
  price: number;
  /** Direct sun in June, in minutes after midnight. */
  sun: [number, number];
  shade: boolean;
  lake: boolean;
  view: "tarn" | "forest" | "moor";
  words: string;
};

export const SITE = {
  name: "Long Tarn",
  dates: "18 to 21 June",
  arrive: "Friday 18 June",
  nights: 3,
};

const at = (hour: number, minute = 0) => hour * 60 + minute;
const open = { shade: false, lake: false, sun: [at(6, 30), at(20)] as [number, number] };
const pines = { shade: true, lake: false, sun: [at(10, 30), at(15, 30)] as [number, number] };
const shore = { shade: false, lake: true, sun: [at(6), at(20, 30)] as [number, number] };

export const PITCHES: Pitch[] = [
  {
    number: 1,
    x: 120,
    y: 56,
    ...pines,
    size: [9, 7],
    price: 26,
    guest: "A couple",
    view: "forest",
    words: "",
  },
  {
    number: 2,
    x: 182,
    y: 56,
    ...pines,
    size: [9, 7],
    price: 26,
    view: "forest",
    words: "Under the pines, behind the warden's hut.",
  },
  {
    number: 3,
    x: 244,
    y: 56,
    ...pines,
    size: [9, 7],
    price: 26,
    guest: "Two cyclists",
    view: "forest",
    words: "",
  },
  {
    number: 4,
    x: 306,
    y: 56,
    ...pines,
    size: [9, 7],
    price: 26,
    view: "forest",
    words: "The quiet corner. Soft needles, no cars.",
  },
  {
    number: 5,
    x: 120,
    y: 138,
    ...open,
    size: [9, 7],
    price: 24,
    guest: "Family of five",
    view: "moor",
    words: "",
  },
  {
    number: 6,
    x: 186,
    y: 138,
    ...open,
    size: [10, 7],
    price: 24,
    view: "moor",
    words: "Open meadow, close to the wash house.",
  },
  {
    number: 7,
    x: 252,
    y: 138,
    ...open,
    size: [9, 7],
    price: 24,
    guest: "A scout group",
    view: "moor",
    words: "",
  },
  {
    number: 8,
    x: 68,
    y: 222,
    ...open,
    size: [9, 7],
    price: 24,
    guest: "A couple",
    view: "moor",
    words: "",
  },
  {
    number: 9,
    x: 134,
    y: 222,
    ...open,
    size: [10, 7],
    price: 24,
    view: "moor",
    words: "Flat and sunny, good for a big tent.",
  },
  {
    number: 10,
    x: 200,
    y: 222,
    ...open,
    size: [9, 7],
    price: 24,
    guest: "Family of four",
    view: "moor",
    words: "",
  },
  {
    number: 11,
    x: 266,
    y: 222,
    ...pines,
    size: [9, 7],
    price: 26,
    view: "forest",
    words: "Between two pines, made for a hammock.",
  },
  {
    number: 12,
    x: 50,
    y: 306,
    ...shore,
    size: [9, 8],
    price: 32,
    guest: "Three friends",
    view: "tarn",
    words: "",
  },
  {
    number: 13,
    x: 116,
    y: 310,
    ...shore,
    size: [9, 8],
    price: 32,
    view: "tarn",
    words: "First row. Swim before breakfast.",
  },
  {
    number: 14,
    x: 182,
    y: 304,
    ...shore,
    size: [9, 8],
    price: 32,
    guest: "Two anglers",
    view: "tarn",
    words: "",
  },
  {
    number: 15,
    x: 248,
    y: 294,
    ...shore,
    size: [9, 8],
    price: 32,
    view: "tarn",
    words: "First row, with the jetty next to you.",
  },
  {
    ...shore,
    number: 16,
    x: 318,
    y: 276,
    size: [10, 8],
    price: 34,
    shade: true,
    sun: [at(8), at(16, 30)],
    view: "tarn",
    words: "First row, and pines for the hot afternoon.",
  },
];

/** What lies beside the first and last pitch of a row. */
export const EDGES: Record<string, string> = {
  before1: "Hut",
  after4: "Pines",
  before5: "Hut",
  after7: "Pines",
  before8: "Track",
  after11: "Pines",
  before12: "Meadow",
  after16: "Pines",
};

export const clock = (minute: number) =>
  `${Math.floor(minute / 60)}:${String(minute % 60).padStart(2, "0")}`;
