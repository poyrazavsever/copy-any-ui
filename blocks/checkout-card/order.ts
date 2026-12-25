/** All amounts are in cents. */
export type Kind = "white" | "bun" | "juice";
export type Order = Record<Kind, number>;

export const menu: { kind: Kind; name: string; price: number; size: number }[] = [
  { kind: "white", name: "Flat white", price: 380, size: 62 },
  { kind: "bun", name: "Cardamom bun", price: 360, size: 55 },
  { kind: "juice", name: "Blood orange juice", price: 450, size: 42 },
];
export const MOST = 4;
const VAT = 9;

export const money = (cents: number) => `€${(cents / 100).toFixed(2)}`;
export const sum = (order: Order) => menu.reduce((n, m) => n + m.price * order[m.kind], 0);
/** The tax that is already inside the prices. */
export const tax = (total: number) => Math.round((total * VAT) / (100 + VAT));
export const taxName = `Including ${VAT}% VAT`;

const pieces = [5000, 2000, 1000, 500, 200, 100, 50, 20, 10];
/** An amount in as few notes and coins as possible. */
export const inPieces = (amount: number) => {
  const out: number[] = [];
  let left = amount;
  for (const p of pieces)
    while (left >= p) {
      out.push(p);
      left -= p;
    }
  return out;
};
export const isNote = (piece: number) => piece >= 500;
/** The exact sum, or the next two notes somebody might hand over. */
export const handOver = (total: number) => [
  total,
  ...[500, 1000, 2000, 5000, 10000].filter((n) => n > total).slice(0, 2),
];

/* ---------- the test card ---------- */

/** A number payment companies publish for trying things out. It belongs to nobody. */
export const TEST = { number: "4242424242424242", date: "1234", code: "123", name: "Ines Marlow" };

export const digits = (text: string, most: number) => text.replace(/\D/g, "").slice(0, most);
export const inFours = (number: string) => number.replace(/(\d{4})(?=\d)/g, "$1 ");
export const asDate = (date: string) =>
  date.length > 2 ? `${date.slice(0, 2)} / ${date.slice(2)}` : date;

/** Real card numbers pass this sum, made-up ones almost never do. */
const couldBeReal = (number: string) =>
  [...number].reverse().reduce((n, c, i) => {
    const d = Number(c) * (i % 2 ? 2 : 1);
    return n + (d > 9 ? d - 9 : d);
  }, 0) %
    10 ===
  0;

export type Card = { number: string; date: string; code: string; name: string };
export type Field = keyof Card;

export const wrong = (card: Card): Partial<Record<Field, string>> => {
  const out: Partial<Record<Field, string>> = {};
  if (card.number.length < 16) out.number = "The number has 16 digits";
  else if (card.number !== TEST.number && couldBeReal(card.number))
    out.number = "This may be a real card. Use the test card.";
  const month = Number(card.date.slice(0, 2));
  const now = new Date();
  if (card.date.length < 4 || month < 1 || month > 12) out.date = "Like 12 / 34";
  else if (
    2000 + Number(card.date.slice(2)) + month / 12 <
    now.getFullYear() + (now.getMonth() + 1) / 12
  )
    out.date = "Already run out";
  if (card.code.length < 3) out.code = "Three digits";
  if (!card.name.trim()) out.name = "Any name will do";
  return out;
};
