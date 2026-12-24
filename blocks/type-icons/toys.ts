/** The four letters that are not letters. Sizes are in thousandths of the font size. */

export const CAP = 700;
export const STEM = 96;

export const HEART =
  "M400 716C362 640 262 566 164 462C78 370 28 292 28 196C28 78 112 -8 220 -8C300 -8 366 36 400 116C434 36 500 -8 580 -8C688 -8 772 78 772 196C772 292 722 370 636 462C538 566 438 640 400 716Z";

export const toys = {
  heart: { width: 800, label: "Heart in place of V. Press to add another." },
  star: { width: 716, label: "Star in place of X. Press to spin it." },
  pill: { width: 1960, label: "Pill in place of O. Press or pull to stretch it." },
  flag: { width: 640, label: "Flag in place of P. Press to wave it." },
} as const;

export type Toy = keyof typeof toys;

export type Glyph = { id: string; letter: string; toy?: Toy; tight?: number };

const spell = (word: string, swap: Record<number, Toy> = {}, tight: Record<number, number> = {}) =>
  [...word].map(
    (letter, i): Glyph => ({
      id: `${word}-${i}`,
      letter,
      toy: swap[i],
      tight: tight[i],
    }),
  );

export const lines: Glyph[][] = [
  spell("WE"),
  spell("DESIGN"),
  spell("LOVELY", { 2: "heart" }, { 5: -0.07 }),
  spell("EXHIBITIONS", { 1: "star" }),
  spell("FOR PEOPLE.", { 1: "pill", 4: "flag" }),
];

/** A spring towards `to`. */
export type Spring = { at: number; v: number; to: number };
export const spring = (at: number): Spring => ({ at, v: 0, to: at });
export function pull(k: Spring, stiff: number, damp: number, dt: number) {
  k.v += ((k.to - k.at) * stiff - k.v * damp) * dt;
  k.at += k.v * dt;
}

const POLE = STEM;
const REACH = 520;
const DROP = 396;

/** The cloth: held at the pole, freer the further out it gets. `gust` 0 to 1. */
export function cloth(time: number, gust: number) {
  const n = 18;
  const top: string[] = [];
  const low: string[] = [];
  const reach = REACH * (1 + gust * 0.32);
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const free = u ** 0.8;
    const sway = Math.sin(u * 5.6 - time) * (22 + gust * 62) * free;
    const x = POLE + reach * u + Math.cos(u * 5.6 - time) * gust * 16 * free;
    const y = sway - gust * 30 * u;
    top.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
    low.unshift(`${(x - 8 * free).toFixed(1)} ${(y + DROP).toFixed(1)}`);
  }
  return `M${top.join("L")}L${low.join("L")}Z`;
}
