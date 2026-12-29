/** One table for the whole page. Everything is worked out from the inside length of the shoe. */

/** Millimetres kept free in front of the longest toe. */
export const ROOM = 12;
export const MIN = 110;
export const MAX = 221;

/** One European size is two thirds of a centimetre. */
const EU_STEP = 20 / 3;
/** One UK size is a third of an inch, and children's sizes start counting at four inches. */
const UK_STEP = 25.4 / 3;

export type Size = {
  eu: number;
  uk: string;
  /** Inside length of the shoe, in millimetres. */
  inner: number;
  /** The longest foot that still has its room to grow. */
  foot: number;
};

function ukLabel(eu: number) {
  const half = Math.round(((eu * EU_STEP) / UK_STEP - 12) * 2) / 2;
  // After 13 the UK scale starts again at 1.
  const n = half > 13.5 ? half - 13 : half;
  return `${Math.floor(n)}${n % 1 ? "½" : ""}`;
}

export const SIZES: Size[] = Array.from({ length: 17 }, (_, i) => {
  const eu = 19 + i;
  const inner = Math.floor(eu * EU_STEP + 0.001);
  return { eu, uk: ukLabel(eu), inner, foot: inner - ROOM };
});

export function sizeFor(mm: number): Size {
  return SIZES.find((x) => x.foot >= mm) ?? SIZES[SIZES.length - 1];
}

export const AGES = [
  { id: "small", label: "1 to 2", weeks: 8 },
  { id: "middle", label: "3 to 5", weeks: 12 },
  { id: "big", label: "6 and up", weeks: 16 },
] as const;

export type AgeId = (typeof AGES)[number]["id"];
