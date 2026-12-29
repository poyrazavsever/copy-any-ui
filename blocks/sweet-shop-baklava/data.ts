/** Everything the shop knows: sweets, box sizes, postage, dates. All money is in pence. */

export type KindId = "square" | "diamond" | "fingers" | "nest" | "carrot" | "walnut";

export type Kind = {
  id: KindId;
  name: string;
  /** Used in sentences: "8 pistachio squares". */
  plural: string;
  grams: number;
  /** Pounds for one kilo. */
  kilo: number;
  /** Days it keeps in the shop box. */
  days: number;
  /** Has a layer of semolina and milk cream, so it does not leave the country. */
  cream: boolean;
};

export const KINDS: Kind[] = [
  {
    id: "square",
    name: "Pistachio square",
    plural: "pistachio squares",
    grams: 40,
    kilo: 38,
    days: 5,
    cream: true,
  },
  {
    id: "carrot",
    name: "Carrot-cut wedge",
    plural: "carrot-cut wedges",
    grams: 75,
    kilo: 40,
    days: 5,
    cream: true,
  },
  {
    id: "nest",
    name: "Bird’s nest",
    plural: "bird’s nests",
    grams: 35,
    kilo: 34,
    days: 10,
    cream: false,
  },
  {
    id: "diamond",
    name: "Almond diamond",
    plural: "almond diamonds",
    grams: 45,
    kilo: 30,
    days: 14,
    cream: false,
  },
  {
    id: "walnut",
    name: "Walnut bar",
    plural: "walnut bars",
    grams: 45,
    kilo: 28,
    days: 14,
    cream: false,
  },
  {
    id: "fingers",
    name: "Two cashew rolls",
    plural: "pairs of cashew rolls",
    grams: 50,
    kilo: 36,
    days: 16,
    cream: false,
  },
];

export const kindOf = (id: KindId) => KINDS.find((k) => k.id === id) as Kind;

export const piecePrice = (k: Kind) => (k.grams * k.kilo) / 10;

export const pounds = (pence: number) =>
  pence % 100 ? `£${(pence / 100).toFixed(2)}` : `£${pence / 100}`;

export const money = (pence: number) => `£${(pence / 100).toFixed(2)}`;

export const weight = (grams: number) =>
  grams < 1000 ? `${grams} g` : `${(grams / 1000).toFixed(2)} kg`;

export type SizeId = "small" | "middle" | "large";

export const SIZES: { id: SizeId; name: string; cols: number; rows: number; zoom: number }[] = [
  { id: "small", name: "Small", cols: 6, rows: 2, zoom: 1.34 },
  { id: "middle", name: "Middle", cols: 8, rows: 3, zoom: 1.19 },
  { id: "large", name: "Large", cols: 10, rows: 4, zoom: 1 },
];

export const sizeOf = (id: SizeId) => SIZES.find((z) => z.id === id) as (typeof SIZES)[number];

export type ZoneId = "shop" | "uk" | "europe" | "america" | "gulf" | "pacific";

export type Zone = {
  id: ZoneId;
  name: string;
  takes: string;
  /** Pence for the first kilo. Null: we have to talk first. */
  first: number | null;
  /** Pence for each further kilo started. */
  more: number;
  /** May the kinds with milk cream go there? */
  cream: boolean;
  rule: string;
};

export const ZONES: Zone[] = [
  {
    id: "shop",
    name: "Collect from the shop",
    takes: "Next open day",
    first: 0,
    more: 0,
    cream: true,
    rule: "Ready from 11:00. We hold it for two days.",
  },
  {
    id: "uk",
    name: "United Kingdom",
    takes: "1 to 2 working days",
    first: 480,
    more: 160,
    cream: true,
    rule: "All six kinds can go. It fits through no letterbox, so choose an address where somebody is in.",
  },
  {
    id: "europe",
    name: "Europe",
    takes: "3 to 5 working days",
    first: 1450,
    more: 400,
    cream: false,
    rule: "No cream kinds. We fill in the customs form; any duty is paid by the person who receives it.",
  },
  {
    id: "america",
    name: "United States and Canada",
    takes: "4 to 7 working days",
    first: 2600,
    more: 800,
    cream: false,
    rule: "No cream kinds. We send the food paperwork ahead of the parcel. Any duty is paid at the door.",
  },
  {
    id: "gulf",
    name: "Middle East and Asia",
    takes: "5 to 8 working days",
    first: 2900,
    more: 900,
    cream: false,
    rule: "No cream kinds. Rules differ by country. We check yours first, and refund you if the answer is no.",
  },
  {
    id: "pacific",
    name: "Australia and New Zealand",
    takes: "Ask first",
    first: null,
    more: 0,
    cream: false,
    rule: "Border checks on food are strict there. Write before you order and we will tell you what can go.",
  },
];

export const postage = (zone: Zone, grams: number) =>
  zone.first === null ? 0 : zone.first + Math.max(0, Math.ceil(grams / 1000) - 1) * zone.more;

/** Dates of 2027. The two Eids follow the moon and can move by a day. */
export const HOLIDAYS = [
  {
    day: "9",
    month: "March",
    name: "Eid al-Fitr",
    note: "Or the 10th, the moon decides",
    post: "Mon 1 March",
    collect: "Sat 6 March",
  },
  {
    day: "21",
    month: "March",
    name: "Nowruz",
    note: "New year, first day of spring",
    post: "Mon 15 March",
    collect: "Sat 20 March",
  },
  {
    day: "2",
    month: "May",
    name: "Orthodox Easter",
    note: "Walnut bars sell out first",
    post: "Mon 26 April",
    collect: "Sat 1 May",
  },
  {
    day: "16",
    month: "May",
    name: "Eid al-Adha",
    note: "Or the 17th, the moon decides",
    post: "Mon 10 May",
    collect: "Sat 15 May",
  },
  {
    day: "25",
    month: "December",
    name: "Christmas",
    note: "The shop is closed on the day",
    post: "Wed 15 Dec",
    collect: "Fri 24 Dec",
  },
];

/** One wedding tray. */
export const TRAY = { pieces: 90, grams: 4050, kilo: 30 };
export const trayPrice = (TRAY.grams * TRAY.kilo) / 10;

export const HOURS = [
  ["Monday", "Closed, we bake"],
  ["Tuesday to Friday", "9:00 to 18:30"],
  ["Saturday", "9:00 to 20:00"],
  ["Sunday", "10:00 to 16:00"],
];
