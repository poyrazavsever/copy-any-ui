import type { Pattern } from "./patterns";

export const papers: { id: Pattern; name: string; says: string; src: string }[] = [
  {
    id: "battal",
    name: "Battal",
    says: "Drops, then nothing. The oldest one.",
    src: "/blocks/stationer/paper-battal.webp",
  },
  {
    id: "gelgit",
    name: "Gelgit",
    says: "Turkish for come and go, like the stylus.",
    src: "/blocks/stationer/paper-gelgit.webp",
  },
  {
    id: "comb",
    name: "Combed",
    says: "One pass, straight down, no stopping.",
    src: "/blocks/stationer/paper-comb.webp",
  },
  {
    id: "nest",
    name: "Nightingale’s nest",
    says: "A spiral turned by hand, forty times.",
    src: "/blocks/stationer/paper-nest.webp",
  },
  {
    id: "nonpareil",
    name: "Nonpareil",
    says: "Our finest comb, thirty-six pins.",
    src: "/blocks/stationer/paper-nonpareil.webp",
  },
  {
    id: "hatip",
    name: "Hatip",
    says: "Drops in drops, opened with a needle.",
    src: "/blocks/stationer/paper-hatip.webp",
  },
];

export const formats = [
  { id: "pocket", name: "Pocket", size: "A6, 96 pages", price: 14 },
  { id: "desk", name: "Desk", size: "A5, 144 pages", price: 19 },
  { id: "large", name: "Large", size: "B5, 192 pages", price: 26 },
  { id: "sheet", name: "Loose sheet", size: "50 by 70 cm", price: 9 },
] as const;

export type Format = (typeof formats)[number]["id"];

/** The notebook made from the visitor's own tray. */
export const OWN_PRICE = 24;
export const INITIALS_PRICE = 3;
export const SEAT_PRICE = 58;
export const POST = 3.5;
export const FREE_POST_FROM = 40;

export const pounds = (n: number) => `£${Number.isInteger(n) ? n : n.toFixed(2)}`;
