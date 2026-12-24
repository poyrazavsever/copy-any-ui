export type Option = { id: string; label: string; short: string; price: number; weeks: number };
export type Stage = { name: string; weeks: number; option?: string };
export type Pack = {
  id: "spark" | "hearth";
  name: string;
  line: string;
  price: number;
  weeks: number;
  features: string[];
  options: Option[];
  stages: Stage[];
};

/** The one place where prices and weeks live: cards, table, timeline and form all read it. */
export const packs: Pack[] = [
  {
    id: "spark",
    name: "Spark",
    line: "One long page for a launch, a course or a small shop that only needs to be found.",
    price: 1900,
    weeks: 3,
    features: [
      "One page, any length",
      "Two rounds of changes",
      "Drawn for phones first",
      "Two weeks of fixes",
    ],
    options: [
      { id: "words", label: "Write the words", short: "words", price: 450, weeks: 1 },
      { id: "bookings", label: "Take bookings", short: "bookings", price: 600, weeks: 1 },
    ],
    stages: [
      { name: "Plan", weeks: 1 },
      { name: "Words", weeks: 1, option: "words" },
      { name: "Design", weeks: 1 },
      { name: "Build", weeks: 1 },
      { name: "Bookings", weeks: 1, option: "bookings" },
    ],
  },
  {
    id: "hearth",
    name: "Hearth",
    line: "The whole site, with a look of its own and pages you can change without me.",
    price: 5800,
    weeks: 6,
    features: [
      "Up to eight pages",
      "Three rounds of changes",
      "Edit every page yourself",
      "Three months of care",
    ],
    options: [
      { id: "words", label: "Write the words", short: "words", price: 1100, weeks: 1 },
      { id: "shop", label: "Add a shop", short: "a shop", price: 1900, weeks: 2 },
    ],
    stages: [
      { name: "Plan", weeks: 1 },
      { name: "Words", weeks: 1, option: "words" },
      { name: "Design", weeks: 2 },
      { name: "Build", weeks: 3 },
      { name: "Shop", weeks: 2, option: "shop" },
    ],
  },
];

export const money = (n: number) => `$${n.toLocaleString("en-US")}`;
export const weeksOf = (n: number) => `${n} ${n === 1 ? "week" : "weeks"}`;
