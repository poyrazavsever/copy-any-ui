import type { ImageSource } from "expo-image";

export type Photo = { id: string; source: ImageSource; ratio: number; what: string };

export const PHOTOS = {
  harbour: {
    id: "harbour",
    source: require("./pictures/harbour.webp"),
    ratio: 1,
    what: "Red boathouses along a still harbour",
  },
  poppies: {
    id: "poppies",
    source: require("./pictures/poppies.webp"),
    ratio: 675 / 900,
    what: "A field of poppies under a blue sky",
  },
  fells: {
    id: "fells",
    source: require("./pictures/fells.webp"),
    ratio: 900 / 556,
    what: "A road winding through brown hills",
  },
  tarn: {
    id: "tarn",
    source: require("./pictures/tarn.webp"),
    ratio: 900 / 556,
    what: "A turquoise lake below grey peaks",
  },
  skye: {
    id: "skye",
    source: require("./pictures/skye.webp"),
    ratio: 900 / 556,
    what: "Green cliffs with a road at their foot",
  },
  barn: {
    id: "barn",
    source: require("./pictures/barn.webp"),
    ratio: 900 / 573,
    what: "A wooden barn on a slope",
  },
  cabin: {
    id: "cabin",
    source: require("./pictures/cabin.webp"),
    ratio: 600 / 900,
    what: "A lit cabin by a lake in the snow",
  },
  dog: {
    id: "dog",
    source: require("./pictures/dog.webp"),
    ratio: 372 / 394,
    what: "A curly blond dog looking up",
  },
  dune: {
    id: "dune",
    source: require("./pictures/dune.webp"),
    ratio: 600 / 900,
    what: "An orange dune",
  },
  shore: {
    id: "shore",
    source: require("./pictures/shore.webp"),
    ratio: 506 / 900,
    what: "Waves on a beach from above",
  },
} satisfies Record<string, Photo>;
export type PhotoId = keyof typeof PHOTOS;

export type Month = {
  name: string;
  short: string;
  year: string;
  /** Photos side by side; a row is as high as it needs to be to show them whole. */
  rows: PhotoId[][];
};
/** Newest first. */
export const MONTHS: Month[] = [
  { name: "June", short: "Jun", year: "2026", rows: [["harbour", "poppies"]] },
  { name: "April", short: "Apr", year: "2026", rows: [["fells"], ["tarn", "skye"], ["barn"]] },
  { name: "February", short: "Feb", year: "2026", rows: [["cabin", "dog"]] },
  { name: "September", short: "Sep", year: "2025", rows: [["dune", "shore"]] },
];

export type Spread = {
  title: string;
  when: string;
  /** Two with room around them; any more close the page side by side. */
  photos: [PhotoId, PhotoId, ...PhotoId[]];
  /** One above the other, or next to each other. */
  layout: "stack" | "side";
  line: string;
};
/** The album, page by page. */
export const SPREADS: Spread[] = [
  {
    title: "Boats and poppies",
    when: "13 to 20 June 2026",
    photos: ["harbour", "poppies"],
    layout: "stack",
    line: "We came for one night and stayed the week.",
  },
  {
    title: "Up in the hills",
    when: "3 to 7 April 2026",
    photos: ["fells", "barn", "tarn", "skye"],
    layout: "stack",
    line: "An hour on this road and we met one tractor.",
  },
  {
    title: "The snow cabin",
    when: "14 to 16 February 2026",
    photos: ["cabin", "dog"],
    layout: "side",
    line: "Biscuit found the only warm chair first.",
  },
  {
    title: "Nothing but sand",
    when: "5 to 12 September 2025",
    photos: ["dune", "shore"],
    layout: "side",
    line: "Still finding some of it in our shoes.",
  },
];
/** The album page a photo is on. */
export const pageOf = (id: PhotoId) =>
  Math.max(
    0,
    SPREADS.findIndex((spread) => spread.photos.includes(id)),
  );
export const OPEN = 1;
export const PICKED: PhotoId[] = ["fells", "tarn", "skye", "barn"];

export const PEOPLE = ["Ada", "Nico", "Gran"];

/** A small printed book, in cents: the cover, every photo on its own page, and the post. */
export const BOOK = { cover: 900, page: 60, post: 290 };
export const bookPrice = (photos: number) => BOOK.cover + photos * BOOK.page + BOOK.post;
export const euro = (cents: number) => `${(cents / 100).toFixed(2)} €`;
export const photos = (count: number) => (count === 1 ? "1 photo" : `${count} photos`);
