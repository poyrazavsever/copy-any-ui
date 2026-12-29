/** Menu, tables and money sums of the demo café. All money is in pence. */

export type Station = "bar" | "kitchen" | "counter";
export type Item = { id: string; name: string; price: number; at: Station; notes: string[] };
export type Line = { id: string; qty: number; note: string };

const MILK = ["Oat milk", "Extra hot", "Decaf"];
const TOAST = ["No butter", "Brown bread", "Cut in four"];
const CAKE = ["Warm", "Two forks", "To take away"];

export const MENU: Item[] = [
  { id: "tea", name: "Pot of tea", price: 280, at: "bar", notes: ["Oat milk", "Lemon", "Decaf"] },
  { id: "flat", name: "Flat white", price: 340, at: "bar", notes: MILK },
  { id: "filter", name: "Filter coffee", price: 290, at: "bar", notes: MILK },
  { id: "choc", name: "Hot chocolate", price: 380, at: "bar", notes: ["Oat milk", "No cream"] },
  { id: "toastie", name: "Cheese toastie", price: 650, at: "kitchen", notes: TOAST },
  { id: "egg", name: "Egg on toast", price: 590, at: "kitchen", notes: TOAST },
  { id: "beans", name: "Beans on toast", price: 540, at: "kitchen", notes: TOAST },
  { id: "soup", name: "Soup and bread", price: 680, at: "kitchen", notes: TOAST },
  { id: "scone", name: "Fruit scone", price: 320, at: "counter", notes: CAKE },
  { id: "carrot", name: "Carrot cake", price: 390, at: "counter", notes: CAKE },
  { id: "flapjack", name: "Flapjack", price: 260, at: "counter", notes: CAKE },
  { id: "short", name: "Shortbread", price: 220, at: "counter", notes: CAKE },
];

export const item = (id: string) => MENU.find((m) => m.id === id) as Item;

export const TABLES: { name: string; lines: Line[] }[] = [
  {
    name: "Table six",
    lines: [
      { id: "tea", qty: 2, note: "" },
      { id: "toastie", qty: 1, note: "Cut in four" },
      { id: "scone", qty: 1, note: "" },
    ],
  },
  {
    name: "Table two",
    lines: [
      { id: "flat", qty: 2, note: "Oat milk" },
      { id: "egg", qty: 1, note: "" },
      { id: "beans", qty: 1, note: "No butter" },
    ],
  },
  {
    name: "Table nine",
    lines: [
      { id: "choc", qty: 2, note: "" },
      { id: "soup", qty: 1, note: "" },
      { id: "toastie", qty: 1, note: "Brown bread" },
      { id: "flapjack", qty: 1, note: "" },
    ],
  },
  {
    name: "Table one",
    lines: [
      { id: "filter", qty: 1, note: "" },
      { id: "carrot", qty: 1, note: "Two forks" },
    ],
  },
];

export const tableAt = (turn: number) => TABLES[turn % TABLES.length];

export const pounds = (p: number) =>
  `£${(p / 100).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const wholePounds = (n: number) => `£${Math.round(n).toLocaleString("en-GB")}`;

export const totalOf = (lines: Line[]) => lines.reduce((n, l) => n + item(l.id).price * l.qty, 0);

/** One entry for every single thing on the table, so guests can each pay their own. */
export const unitsOf = (lines: Line[]) =>
  lines
    .flatMap((l) => Array.from({ length: l.qty }, (_, j) => ({ key: `${l.id}-${j}`, id: l.id })))
    .map((u, i) => ({ ...u, i }));

/** Splits to the penny: the first guests carry what does not divide. */
export const evenly = (total: number, guests: number) =>
  Array.from(
    { length: guests },
    (_, i) => Math.floor(total / guests) + (i < total % guests ? 1 : 0),
  );

/* The drawer, piece by piece. */
export const PIECES = [5000, 2000, 1000, 500, 200, 100, 50, 20, 10, 5, 2, 1];
export const pieceName = (p: number) => (p < 100 ? `${p}p` : `£${p / 100}`);
export const FLOAT = 10000;
export const OPENING = { receipts: 46, cash: 21240, card: 43170 };
export const OPENING_DRAWER = [0, 6, 9, 9, 10, 22, 16, 25, 17, 10, 6, 8];

export const worth = (drawer: number[]) => drawer.reduce((n, c, i) => n + c * PIECES[i], 0);

/** The fewest pieces that make an amount, from what is there. Null when it cannot be made. */
export function pick(amount: number, from?: number[]): number[] | null {
  let left = amount;
  const out = PIECES.map((p, i) => {
    const n = Math.min(Math.floor(left / p), from ? from[i] : Number.POSITIVE_INFINITY);
    left -= n * p;
    return n;
  });
  return left === 0 ? out : null;
}

/** What a guest is likely to hand over, limited to what the drawer can give change for. */
export function likely(amount: number, drawer: number[]) {
  const up = [500, 1000, 2000, 5000].map((n) => Math.ceil(amount / n) * n);
  return [...new Set([amount, ...up])]
    .sort((a, b) => a - b)
    .filter((g) => pick(g - amount, drawer))
    .slice(0, 4);
}

export const clock = (sale: number) => {
  const m = 14 * 60 + 5 + sale * 3;
  return `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, "0")}`;
};
