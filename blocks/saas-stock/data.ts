export type SupplierId = "brightwater" | "hobday" | "fenn";
export type ProductId = "sardines" | "tea" | "jam" | "soap" | "matches" | "twine";

export type Supplier = {
  id: SupplierId;
  name: string;
  person: string;
  email: string;
  /** Days between the email and the van. */
  days: number;
};

export type Product = {
  id: ProductId;
  name: string;
  /** Twelve digits from the range kept for codes made inside a shop. */
  code: string;
  supplier: SupplierId;
  perDay: number;
  reserve: number;
  cost: number;
  price: number;
  start: number;
  /** Sold in the last 28 days. */
  sold: number;
  /** Units side by side on the shelf. */
  across: number;
};

export const SUPPLIERS: Record<SupplierId, Supplier> = {
  brightwater: {
    id: "brightwater",
    name: "Brightwater Foods",
    person: "Halina",
    email: "orders@brightwater.example",
    days: 2,
  },
  hobday: {
    id: "hobday",
    name: "Hobday Dry Goods",
    person: "Mr Hobday",
    email: "desk@hobday.example",
    days: 1,
  },
  fenn: {
    id: "fenn",
    name: "Fenn Household",
    person: "Suleiman",
    email: "trade@fennhousehold.example",
    days: 3,
  },
};

export const PRODUCTS: Product[] = [
  {
    id: "sardines",
    name: "Sardines",
    code: "200417300011",
    supplier: "brightwater",
    perDay: 1,
    reserve: 4,
    cost: 2.1,
    price: 3.6,
    start: 3,
    sold: 31,
    across: 2,
  },
  {
    id: "tea",
    name: "Black tea",
    code: "200417300028",
    supplier: "hobday",
    perDay: 3,
    reserve: 3,
    cost: 2.8,
    price: 4.9,
    start: 8,
    sold: 82,
    across: 2,
  },
  {
    id: "jam",
    name: "Plum jam",
    code: "200417300035",
    supplier: "brightwater",
    perDay: 1,
    reserve: 3,
    cost: 2.4,
    price: 4.2,
    start: 5,
    sold: 26,
    across: 2,
  },
  {
    id: "soap",
    name: "Pine soap",
    code: "200417300042",
    supplier: "fenn",
    perDay: 2,
    reserve: 2,
    cost: 1.6,
    price: 3.2,
    start: 9,
    sold: 58,
    across: 3,
  },
  {
    id: "matches",
    name: "Matches",
    code: "200417300059",
    supplier: "hobday",
    perDay: 1,
    reserve: 4,
    cost: 0.9,
    price: 1.8,
    start: 4,
    sold: 24,
    across: 2,
  },
  {
    id: "twine",
    name: "Twine",
    code: "200417300066",
    supplier: "fenn",
    perDay: 1,
    reserve: 3,
    cost: 1.75,
    price: 3.5,
    start: 7,
    sold: 29,
    across: 2,
  },
];

export const byId = (id: ProductId) => PRODUCTS.find((p) => p.id === id) ?? PRODUCTS[0];

/** What the shop sells while it waits for the van. At this count we ask. */
export const limitOf = (p: Product) => p.perDay * SUPPLIERS[p.supplier].days;

/** Sales per day times delivery days, plus the reserve. */
export const orderOf = (p: Product) => limitOf(p) + p.reserve;

/** Most units that can ever stand on the shelf: the limit plus one order. */
export const mostOf = (p: Product) => Math.max(p.start, limitOf(p) + orderOf(p));

export const pounds = (n: number) => `£${n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;

export const daysText = (n: number) => (n === 1 ? "1 day" : `${n} days`);

const LEFT = [
  "0001101",
  "0011001",
  "0010011",
  "0111101",
  "0100011",
  "0110001",
  "0101111",
  "0111011",
  "0110111",
  "0001011",
];
const PARITY = [
  "LLLLLL",
  "LLGLGG",
  "LLGGLG",
  "LLGGGL",
  "LGLLGG",
  "LGGLLG",
  "LGGGLL",
  "LGLGLG",
  "LGLGGL",
  "LGGLGL",
];

/** Adds the thirteenth digit, so a real scanner accepts the code. */
export function fullCode(code: string) {
  const sum = [...code].reduce((t, d, i) => t + Number(d) * (i % 2 ? 3 : 1), 0);
  return code + ((10 - (sum % 10)) % 10);
}

/** EAN-13 as one SVG path, 95 modules wide. */
export function barcodePath(code: string, height: number) {
  const digits = [...fullCode(code)].map(Number);
  const right = (d: number) => [...LEFT[d]].map((b) => (b === "1" ? "0" : "1")).join("");
  const parity = PARITY[digits[0]];
  const a = digits
    .slice(1, 7)
    .map((d, i) => (parity[i] === "L" ? LEFT[d] : [...right(d)].reverse().join("")));
  const bits = `101${a.join("")}01010${digits.slice(7).map(right).join("")}101`;
  return [...bits.matchAll(/1+/g)]
    .map((m) => `M${m.index} 0h${m[0].length}v${height}h-${m[0].length}z`)
    .join("");
}
