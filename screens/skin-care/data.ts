export type ProductId = "cleanser" | "serum" | "cream" | "balm" | "mask" | "mist";

/** A bottle without its background. All measures are parts of the picture. */
export type Cutout = {
  kind: "cutout";
  source: number;
  ratio: number;
  /** Height next to the others on the shelf; the tallest is 1. */
  scale: number;
  /** Middle of the bottle; the rest of the picture is its shadow. */
  middle: number;
  /** Where the bottle stands. */
  foot: number;
  /** Top and bottom of what is inside. */
  inside: [number, number];
};

/** A photo that fills its frame. */
export type Photo = { kind: "photo"; source: number; inside: [number, number] };

export type Product = {
  id: ProductId;
  name: string;
  size: string;
  picture: Cutout | Photo;
  /** First day it was open, and how many months it keeps after that. */
  opened: string;
  months: number;
  /** How much is left, 0 to 100. */
  left: number;
};

export type Part = "morning" | "evening";

// Sample data: replace all of it with your own.
export const TODAY = "2027-05-12";

export const SHELVES: { part: Part; name: string; products: ProductId[] }[] = [
  { part: "morning", name: "Morning", products: ["cleanser", "serum", "cream"] },
  { part: "evening", name: "Evening", products: ["cleanser", "serum", "balm"] },
];

/** Things you reach for now and then. */
export const SOMETIMES: ProductId[] = ["mask", "mist"];

/** What to do in the evening, and how many seconds to give it. */
export const STEPS: { id: ProductId; todo: string; seconds: number }[] = [
  { id: "cleanser", todo: "Massage in, then rinse", seconds: 60 },
  { id: "serum", todo: "Three drops, pat in", seconds: 30 },
  { id: "balm", todo: "A little, warmed in your hands", seconds: 20 },
];

export const PRODUCTS: Product[] = [
  {
    id: "cleanser",
    name: "Milk cleanser",
    size: "200 ml",
    picture: {
      kind: "cutout",
      source: require("./pictures/cleanser.webp"),
      ratio: 345 / 509,
      scale: 1,
      middle: 0.71,
      foot: 0.975,
      inside: [0.4, 0.95],
    },
    opened: "2027-03-04",
    months: 6,
    left: 65,
  },
  {
    id: "serum",
    name: "Squalane serum",
    size: "30 ml",
    picture: {
      kind: "cutout",
      source: require("./pictures/serum.webp"),
      ratio: 321 / 424,
      scale: 0.8,
      middle: 0.76,
      foot: 0.975,
      inside: [0.42, 0.95],
    },
    opened: "2027-04-20",
    months: 3,
    left: 80,
  },
  {
    id: "cream",
    name: "Day cream",
    size: "50 ml",
    picture: {
      kind: "cutout",
      source: require("./pictures/cream.webp"),
      ratio: 427 / 341,
      scale: 0.5,
      middle: 0.58,
      foot: 0.96,
      inside: [0.34, 0.92],
    },
    opened: "2026-12-10",
    months: 9,
    left: 30,
  },
  {
    id: "balm",
    name: "Night balm",
    size: "40 ml",
    picture: {
      kind: "cutout",
      source: require("./pictures/balm.webp"),
      ratio: 399 / 164,
      scale: 0.27,
      middle: 0.61,
      foot: 0.94,
      inside: [0.5, 0.93],
    },
    opened: "2027-01-15",
    months: 12,
    left: 50,
  },
  {
    id: "mask",
    name: "Clay mask",
    size: "75 ml",
    picture: { kind: "photo", source: require("./pictures/tube.webp"), inside: [0.1, 0.86] },
    opened: "2027-02-01",
    months: 6,
    left: 75,
  },
  {
    id: "mist",
    name: "Rosehip mist",
    size: "50 ml",
    picture: { kind: "photo", source: require("./pictures/mist.webp"), inside: [0.1, 0.9] },
    opened: "2027-04-28",
    months: 6,
    left: 90,
  },
];

const MONTHS =
  "January February March April May June July August September October November December".split(
    " ",
  );

/** "4 September 2027", `later` months after an ISO date. */
export function dateOf(iso: string, later = 0) {
  const [year = 0, month = 1, day = 1] = iso.split("-").map(Number);
  const index = month - 1 + later;
  const last = new Date(Date.UTC(year, index + 1, 0)).getUTCDate();
  return `${Math.min(day, last)} ${MONTHS[index % 12]} ${year + Math.floor(index / 12)}`;
}

/** How full, in words people use. */
export function leftInWords(left: number) {
  if (left <= 0) return "Empty";
  if (left <= 10) return "Almost empty";
  if (left <= 30) return "About a quarter left";
  if (left <= 42) return "About a third left";
  if (left <= 58) return "About half left";
  if (left <= 70) return "About two thirds left";
  if (left <= 88) return "Most of it left";
  return "Almost full";
}
