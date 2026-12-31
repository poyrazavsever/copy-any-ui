// The whole price list and recipe in one place. All sums are in pence.
export type Size = "small" | "large";
export type Milk = "none" | "whole" | "oat" | "coconut";
export type Ice = "little" | "normal" | "lots";
export type Syrup = "none" | "cherry" | "vanilla" | "caramel";

export type Drink = { size: Size; milk: Milk; ice: Ice; syrup: Syrup };

export const sizes: Record<Size, { label: string; ml: number; add: number }> = {
  small: { label: "Small", ml: 300, add: 0 },
  large: { label: "Large", ml: 450, add: 80 },
};
export const milks: Record<Milk, { label: string; add: number }> = {
  none: { label: "No milk", add: 0 },
  whole: { label: "Whole", add: 40 },
  oat: { label: "Oat", add: 40 },
  coconut: { label: "Coconut", add: 60 },
};
export const ices: Record<Ice, { label: string; share: number; cubes: number }> = {
  little: { label: "A little", share: 0.2, cubes: 3 },
  normal: { label: "Normal", share: 0.3, cubes: 5 },
  lots: { label: "Lots", share: 0.4, cubes: 8 },
};
export const syrups: Record<Syrup, { label: string; add: number }> = {
  none: { label: "No syrup", add: 0 },
  cherry: { label: "Cherry", add: 50 },
  vanilla: { label: "Vanilla", add: 50 },
  caramel: { label: "Caramel", add: 50 },
};

export const base = 320;

export const price = (d: Drink) =>
  base + sizes[d.size].add + milks[d.milk].add + syrups[d.syrup].add;

export const pounds = (p: number) => `£${(p / 100).toFixed(2)}`;

/** What is in the glass. The four numbers always add up to the size of the cup. */
export function recipe(d: Drink) {
  const full = sizes[d.size].ml;
  const ice = Math.round(full * ices[d.ice].share);
  const syrup = d.syrup === "none" ? 0 : d.size === "large" ? 35 : 25;
  const milk = d.milk === "none" ? 0 : Math.round(((full - ice - syrup) * 0.4) / 5) * 5;
  return { full, ice, syrup, milk, coffee: full - ice - syrup - milk };
}
