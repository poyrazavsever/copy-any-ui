/** All money is in cents, so sums never drift. */
export type Option = { id: string; name: string; cents: number };

/** From large to small, as they stand beside the cup. */
export const SIZES = [
  { id: "large", name: "Large", note: "480 ml", cents: 490 },
  { id: "medium", name: "Medium", note: "360 ml", cents: 440 },
  { id: "small", name: "Small", note: "240 ml", cents: 390 },
];

export const MILKS: Option[] = [
  { id: "whole", name: "Whole", cents: 0 },
  { id: "oat", name: "Oat", cents: 40 },
  { id: "soy", name: "Soy", cents: 30 },
];

export const ICES: Option[] = [
  { id: "less", name: "Less", cents: 0 },
  { id: "normal", name: "Normal", cents: 0 },
  { id: "extra", name: "Extra", cents: 0 },
];

export type Slot = { at: string; full?: boolean };
export const SLOTS: Slot[] = [
  { at: "8:00", full: true },
  { at: "8:10" },
  { at: "8:20" },
  { at: "8:30" },
  { at: "8:40" },
  { at: "8:50", full: true },
  { at: "9:00" },
  { at: "9:10" },
];

export const SHOP = "Mill Street 9";
export const CROISSANT = { name: "Sugared croissant", note: "Still warm at eight", cents: 260 };

export type Drink = { size: string; milk: string; ice: string };

/** The sample order: replace with the last one this person made. */
export const DRINK: Drink = { size: "medium", milk: "oat", ice: "normal" };
export const SLOT = "8:20";

const find = <Item extends { id: string }>(list: Item[], id: string) =>
  list.find((one) => one.id === id) ?? list[0];

export const drinkPrice = ({ size, milk }: Drink) =>
  find(SIZES, size).cents + find(MILKS, milk).cents;

/** "Medium, oat milk, less ice" */
export const drinkWords = ({ size, milk, ice }: Drink) =>
  [
    find(SIZES, size).name,
    `${find(MILKS, milk).name.toLowerCase()} milk`,
    ice !== "normal" && `${find(ICES, ice).name.toLowerCase()} ice`,
  ]
    .filter(Boolean)
    .join(", ");

/** 480 becomes €4.80 */
export const money = (cents: number) => `€${(cents / 100).toFixed(2)}`;
