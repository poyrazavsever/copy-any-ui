export const PHONE = "01632 960839";
export const PHONE_HREF = "tel:+441632960839";
export const EMAIL = "hello@tindleprint.example";

export type ProductId = "cards" | "flyers" | "posters" | "booklets";
export type ArtId = "card" | "flyer" | "poster" | "cover" | "inside";

export type Option = {
  name: string;
  /** Added to the table price, in per cent. */
  add: number;
  /** Extra working days. */
  days?: number;
};
export type Paper = Option & { tone: string };
export type Step = { amount: number; prices: [number, number]; days: number };

export type Product = {
  tab: string;
  one: string;
  many: string;
  size: string;
  /** The second column of the price table is both sides, or twice the pages. */
  side: string;
  sides: [string, string];
  papers: Paper[];
  finishes: Option[];
  steps: Step[];
  /** The step picked first. */
  first: number;
  /** One cell on the sheet in mm, 3 mm of bleed on every edge included. */
  cell: [number, number];
  cols: number;
  rows: number;
  art: ArtId[];
};

const WHITE = "#ffffff";
const SOFT = "#fbf8ee";
const GREY = "#e9e5da";

export const PRODUCTS: Record<ProductId, Product> = {
  cards: {
    tab: "Cards",
    one: "card",
    many: "cards",
    size: "Business card, 55 × 85 mm",
    side: "Sides",
    sides: ["One side", "Both sides"],
    papers: [
      { name: "Silk 350", add: 0, tone: WHITE },
      { name: "Uncoated 350", add: 10, tone: SOFT },
      { name: "Cotton 600", add: 60, tone: SOFT },
    ],
    finishes: [
      { name: "Plain", add: 0 },
      { name: "Round corners", add: 15, days: 1 },
      { name: "Matt laminate", add: 20, days: 1 },
    ],
    steps: [
      { amount: 100, prices: [18, 24], days: 2 },
      { amount: 250, prices: [26, 34], days: 2 },
      { amount: 500, prices: [36, 46], days: 3 },
      { amount: 1000, prices: [54, 68], days: 3 },
      { amount: 2000, prices: [88, 110], days: 4 },
    ],
    first: 2,
    cell: [61, 91],
    cols: 7,
    rows: 3,
    art: ["card"],
  },
  flyers: {
    tab: "Flyers",
    one: "flyer",
    many: "flyers",
    size: "A5 flyer, 210 × 148 mm",
    side: "Sides",
    sides: ["One side", "Both sides"],
    papers: [
      { name: "Silk 150", add: 0, tone: WHITE },
      { name: "Uncoated 120", add: 5, tone: SOFT },
      { name: "Recycled 140", add: 10, tone: GREY },
    ],
    finishes: [
      { name: "Flat", add: 0 },
      { name: "Folded once", add: 20, days: 1 },
    ],
    steps: [
      { amount: 100, prices: [22, 30], days: 2 },
      { amount: 250, prices: [34, 46], days: 2 },
      { amount: 500, prices: [49, 66], days: 3 },
      { amount: 1000, prices: [74, 98], days: 3 },
      { amount: 2000, prices: [118, 156], days: 4 },
    ],
    first: 2,
    cell: [216, 154],
    cols: 2,
    rows: 2,
    art: ["flyer"],
  },
  posters: {
    tab: "Posters",
    one: "poster",
    many: "posters",
    size: "A3 poster, 420 × 297 mm",
    side: "Sides",
    sides: ["One side", "Both sides"],
    papers: [
      { name: "Silk 170", add: 0, tone: WHITE },
      { name: "Recycled 140", add: 10, tone: GREY },
      { name: "Photo satin 240", add: 40, tone: WHITE },
    ],
    finishes: [
      { name: "Plain", add: 0 },
      { name: "Matt laminate", add: 30, days: 1 },
    ],
    steps: [
      { amount: 1, prices: [3, 5], days: 1 },
      { amount: 10, prices: [14, 22], days: 1 },
      { amount: 25, prices: [28, 44], days: 1 },
      { amount: 50, prices: [45, 70], days: 2 },
      { amount: 100, prices: [72, 112], days: 2 },
    ],
    first: 2,
    cell: [426, 303],
    cols: 1,
    rows: 1,
    art: ["poster"],
  },
  booklets: {
    tab: "Booklets",
    one: "booklet",
    many: "booklets",
    size: "A5 landscape booklet, stapled",
    side: "Pages",
    sides: ["8 pages", "16 pages"],
    papers: [
      { name: "Silk 150", add: 0, tone: WHITE },
      { name: "Uncoated 120", add: 5, tone: SOFT },
      { name: "Recycled 140", add: 10, tone: GREY },
    ],
    finishes: [
      { name: "Plain cover", add: 0 },
      { name: "Laminated cover", add: 15, days: 1 },
    ],
    steps: [
      { amount: 25, prices: [48, 78], days: 3 },
      { amount: 50, prices: [76, 122], days: 3 },
      { amount: 100, prices: [118, 188], days: 3 },
      { amount: 250, prices: [215, 345], days: 4 },
      { amount: 500, prices: [340, 540], days: 4 },
    ],
    first: 2,
    cell: [426, 154],
    cols: 1,
    rows: 2,
    art: ["cover", "inside"],
  },
};

export const PRODUCT_IDS = Object.keys(PRODUCTS) as ProductId[];
export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

export const HOUR = 36;
export const HELP = [
  { hours: 0, name: "My file is ready", note: "You send a PDF, we check it for free." },
  { hours: 0.5, name: "Tidy it up", note: "Add bleed, swap a phone number, fix a blurry logo." },
  {
    hours: 1,
    name: "Lay out a card or a flyer",
    note: "From your words, your logo and a rough idea.",
  },
  {
    hours: 3,
    name: "Lay out an 8-page booklet",
    note: "From a text document and a folder of pictures.",
  },
];

export const DELIVERY = [
  { name: "Collect", price: 0, note: "From the counter, from 4 pm on the day." },
  { name: "Bike, up to 3 miles", price: 5, note: "At your door by 6 pm on the day." },
  { name: "Bike, 3 to 6 miles", price: 9, note: "At your door by 6 pm on the day." },
];

export type Order = {
  product: ProductId;
  step: number;
  side: 0 | 1;
  paper: number;
  finish: number;
  /** Day the file arrives by noon, 0 is Monday. */
  day: number;
  help: number;
  delivery: number;
};

export const FIRST_ORDER: Order = {
  product: "cards",
  step: 2,
  side: 0,
  paper: 0,
  finish: 0,
  day: 0,
  help: 0,
  delivery: 0,
};

const WORDS: Record<number, string> = {
  1: "One",
  10: "Ten",
  25: "Twenty-five",
  50: "Fifty",
  100: "One hundred",
  250: "Two fifty",
  500: "Five hundred",
  1000: "One thousand",
  2000: "Two thousand",
};

export const pounds = (n: number) => `£${Number.isInteger(n) ? n : n.toFixed(2)}`;
export const count = (n: number) => n.toLocaleString("en-GB");

/** Everything the page says about an order comes from here. */
export function quote(o: Order) {
  const p = PRODUCTS[o.product];
  const step = p.steps[o.step];
  const paper = p.papers[o.paper];
  const finish = p.finishes[o.finish];
  const base = step.prices[o.side];
  const paperAdd = Math.round((base * paper.add) / 100);
  const finishAdd = Math.round((base * finish.add) / 100);
  const print = base + paperAdd + finishAdd;

  const help = HELP[o.help].hours * HOUR;
  const courier = DELIVERY[o.delivery].price;

  const days = step.days + (finish.days ?? 0) + (help ? 1 : 0);
  const at = o.day + days;
  const name = DAYS[at % 5];
  const ready = at < 5 ? name : at < 10 ? `next ${name}` : `${name} week`;

  const booklet = o.product === "booklets";
  const up = booklet ? 1 : p.cols * p.rows;
  const sheets = booklet ? step.amount * (o.side + 1) : Math.ceil(step.amount / up);
  const spare = booklet ? 0 : sheets * up - step.amount;

  const pence = (print / step.amount) * 100;
  const each = pence < 100 ? `${Number(pence.toFixed(1))}p` : `£${(pence / 100).toFixed(2)}`;

  return {
    p,
    step,
    paper,
    finish,
    base,
    paperAdd,
    finishAdd,
    print,
    help,
    courier,
    total: print + help + courier,
    days,
    ready,
    up,
    sheets,
    spare,
    each,
    words: WORDS[step.amount],
    noun: step.amount === 1 ? p.one : p.many,
  };
}
