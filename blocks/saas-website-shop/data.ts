export type TradeId = "flowers" | "bakery" | "barber" | "bikes" | "grocer";
export type ColourId = "tomato" | "royal" | "leaf" | "marigold" | "plum";
export type Line = { id: number; name: string; pence: number };

export type Trade = {
  id: TradeId;
  label: string;
  /** The name on the sample until somebody types their own. */
  shop: string;
  headline: string;
  sub: string;
  button: string;
  listTitle: string;
  hours: [days: string, time: string][];
  noteTitle: string;
  note: string;
  lines: Line[];
  /** What the sample order starts with: line id and how many. */
  order: Record<number, number>;
  reply: string;
};

const lines = (...rows: [string, number][]): Line[] =>
  rows.map(([name, pence], i) => ({ id: i + 1, name, pence }));

export const TRADES: Trade[] = [
  {
    id: "flowers",
    label: "Flowers",
    shop: "Odd Stems",
    headline: "Cut this morning, on your table by noon.",
    sub: "Seasonal bunches, wedding and funeral flowers, delivery in town for £4.",
    button: "Order by message",
    listTitle: "Flowers and plants",
    hours: [
      ["Tuesday to Friday", "8:30 to 17:30"],
      ["Saturday", "8:00 to 16:00"],
      ["Sunday, Monday", "Closed"],
    ],
    noteTitle: "Friday bunch",
    note: "Whatever came in best this week, tied up for £10 from three o'clock.",
    lines: lines(
      ["Small seasonal bunch", 1400],
      ["Large seasonal bunch", 2800],
      ["Ten tulips", 900],
      ["A dozen roses, hand tied", 3600],
      ["Fern in a pot", 1200],
      ["Letterbox flowers", 2200],
    ),
    order: { 1: 1, 3: 2 },
    reply: "Lovely, the bunch and both lots of tulips will be in a bucket for you.",
  },
  {
    id: "bakery",
    label: "Bakery",
    shop: "Early Crumb",
    headline: "Bread at seven. Often gone by two.",
    sub: "Slow sourdough, soft buns and birthday cakes, baked behind the counter.",
    button: "Order by message",
    listTitle: "On the shelf",
    hours: [
      ["Tuesday to Saturday", "7:00 to 15:00"],
      ["Sunday", "8:00 to 13:00"],
      ["Monday", "Closed"],
    ],
    noteTitle: "Cake for Saturday",
    note: "Tell us by Wednesday evening: how many people, which flavour, whose name.",
    lines: lines(
      ["Sourdough loaf", 420],
      ["Seeded rye", 460],
      ["Cinnamon bun", 280],
      ["Butter croissant", 240],
      ["Cheese twist", 310],
      ["Birthday cake, serves ten", 3200],
    ),
    order: { 1: 1, 3: 4 },
    reply: "All put aside for you, loaf and buns.",
  },
  {
    id: "barber",
    label: "Barber",
    shop: "Short Notice",
    headline: "Walk in, sit down, look sharp.",
    sub: "Three chairs, no appointment needed. Send a message if you want a set time.",
    button: "Book by message",
    listTitle: "Cuts and shaves",
    hours: [
      ["Monday to Friday", "9:00 to 18:00"],
      ["Saturday", "8:00 to 16:00"],
      ["Sunday", "Closed"],
    ],
    noteTitle: "The quiet chair",
    note: "Wednesday mornings: no music, no small talk, the same good haircut.",
    lines: lines(
      ["Skin fade", 1900],
      ["Scissor cut", 2100],
      ["Beard trim", 1100],
      ["Cut and beard", 2800],
      ["Under twelves", 1300],
      ["Hot towel shave", 2400],
    ),
    order: { 1: 1, 5: 1 },
    reply: "Two chairs next to each other are yours. See you then.",
  },
  {
    id: "bikes",
    label: "Bikes",
    shop: "Second Gear",
    headline: "Dropped off by ten, rolling by five.",
    sub: "Repairs and servicing for every bike with pedals. We ring before we spend.",
    button: "Book by message",
    listTitle: "Repairs, parts included",
    hours: [
      ["Tuesday to Friday", "8:00 to 18:00"],
      ["Saturday", "9:00 to 17:00"],
      ["Sunday, Monday", "Closed"],
    ],
    noteTitle: "A bike to borrow",
    note: "If your repair needs a night with us, ride home on one of ours for free.",
    lines: lines(
      ["Puncture, with new tube", 1200],
      ["Basic service", 4500],
      ["Full service", 9500],
      ["Brakes adjusted", 1800],
      ["Wheel trued", 2000],
      ["New chain, fitted", 3400],
    ),
    order: { 1: 1, 4: 1 },
    reply: "Bring it round. Both jobs will be done the same day.",
  },
  {
    id: "grocer",
    label: "Grocer",
    shop: "Pip & Peel",
    headline: "What is ripe today, by the paper bag.",
    sub: "Fruit, vegetables and herbs, picked out by hand or packed in a box.",
    button: "Order by message",
    listTitle: "Good this week",
    hours: [
      ["Monday to Friday", "8:00 to 18:00"],
      ["Saturday", "8:00 to 17:00"],
      ["Sunday", "9:00 to 13:00"],
    ],
    noteTitle: "Veg box Thursday",
    note: "Eight kinds of whatever is in season, enough for two people for a week.",
    lines: lines(
      ["Vine tomatoes, 500 g", 240],
      ["Pears, 1 kg", 290],
      ["Six oranges", 360],
      ["New potatoes, 1 kg", 180],
      ["Beetroot, a bunch", 220],
      ["Veg box for two", 1500],
    ),
    order: { 1: 2, 3: 1 },
    reply: "Packed and behind the counter. We picked you the ripe ones.",
  },
];

export const tradeOf = (id: TradeId) => TRADES.find((t) => t.id === id) ?? TRADES[0];

/** main: large areas. on: text on main. deep: dark areas and text on tint. tint: pale areas. */
export const COLOURS: Record<
  ColourId,
  { label: string; main: string; on: string; deep: string; tint: string }
> = {
  tomato: { label: "Tomato", main: "#ff5137", on: "#0e1a4d", deep: "#8a1c0d", tint: "#ffece8" },
  royal: { label: "Royal blue", main: "#1f45e0", on: "#ffffff", deep: "#0f2280", tint: "#e8edff" },
  leaf: { label: "Leaf green", main: "#0a7a4a", on: "#ffffff", deep: "#05452a", tint: "#e2f5eb" },
  marigold: { label: "Marigold", main: "#ffbd14", on: "#3d2600", deep: "#6e4300", tint: "#fff4d1" },
  plum: { label: "Plum", main: "#86235f", on: "#ffffff", deep: "#4a0e33", tint: "#fae8f3" },
};
export const COLOUR_IDS = Object.keys(COLOURS) as ColourId[];

export const NAME_MAX = 22;
export const LINES_MAX = 8;
export const SHOP_PHONE = "01632 960154";
export const HELP_PHONE = "01632 960203";

/** Two prices; a year costs ten months. */
export const PLANS = [
  { id: "page", name: "Page", month: 8, text: "A site with your prices, hours, photos and map." },
  {
    id: "counter",
    name: "Counter",
    month: 16,
    text: "The same site, and customers can order or book by message.",
  },
] as const;
export const YEAR_MONTHS = 10;
export const DOMAIN_YEAR = 12;

export const money = (pence: number) => `£${(pence / 100).toFixed(2)}`;

/** "4.2", "£4,20" and "4" are prices; anything else is null. */
export function readPrice(text: string): number | null {
  const m = /^£?\s*(\d{1,4})(?:[.,](\d{1,2}))?$/.exec(text.trim());
  return m ? Number(m[1]) * 100 + Number((m[2] ?? "0").padEnd(2, "0")) : null;
}

/** "Pip & Peel" becomes "pipandpeel". */
export function hostOf(name: string) {
  const plain = name
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/ı/g, "i")
    .replace(/ß/g, "ss")
    .replace(/ø/g, "o")
    .replace(/ł/g, "l")
    .normalize("NFD")
    .replace(/[^a-z0-9]/g, "");
  return plain || "yourshop";
}
