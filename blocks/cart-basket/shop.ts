/* Everything about money, in whole cents. Prices include the tax. */

export const FREE_FROM = 3000;
export const DELIVERY = 450;
/** Per cent, already inside every price and inside the delivery. */
export const TAX = 7;
export const MOST = 5;
export const vouchers: Record<string, number> = { ORCHARD10: 10 };

export const goods = [
  { id: "tomato", name: "Tomatoes", pack: "500 g", price: 340 },
  { id: "pear", name: "Pears", pack: "1 kg", price: 380 },
  { id: "squash", name: "Orange squash", pack: "one", price: 290 },
  { id: "aubergine", name: "Aubergines", pack: "two", price: 360 },
  { id: "onion", name: "Red onions", pack: "1 kg", price: 220 },
  { id: "apple", name: "Apples", pack: "1 kg", price: 320 },
] as const;
export type Good = (typeof goods)[number]["id"];
export const good = (id: Good) => goods.find((g) => g.id === id) ?? goods[0];

export type Line = { id: Good; count: number };
export const first: Line[] = [
  { id: "tomato", count: 1 },
  { id: "pear", count: 2 },
  { id: "squash", count: 1 },
  { id: "aubergine", count: 1 },
];

export const slots = [
  { id: "thu", day: "Thursday", hours: "9 to 12" },
  { id: "fri", day: "Friday", hours: "14 to 18" },
  { id: "sat", day: "Saturday", hours: "9 to 12" },
] as const;
export type Slot = (typeof slots)[number]["id"];

export function sums(lines: Line[], voucher: string | null) {
  const worth = lines.reduce((n, l) => n + good(l.id).price * l.count, 0);
  const off = voucher ? Math.round((worth * (vouchers[voucher] ?? 0)) / 100) : 0;
  /* The limit looks at the goods before a voucher, so a voucher never costs you the delivery. */
  const delivery = worth === 0 || worth >= FREE_FROM ? 0 : DELIVERY;
  const total = worth - off + delivery;
  const tax = Math.round((total * TAX) / (100 + TAX));
  return { worth, off, delivery, total, tax, missing: Math.max(0, FREE_FROM - worth) };
}

/** Sets how many there are of something. None takes the line away, a new thing goes to the end. */
export function change(lines: Line[], id: Good, count: number): Line[] {
  const n = Math.min(MOST, Math.max(0, count));
  if (!n) return lines.filter((l) => l.id !== id);
  if (!lines.some((l) => l.id === id)) return [...lines, { id, count: n }];
  return lines.map((l) => (l.id === id ? { id, count: n } : l));
}

export const euro = (cents: number) =>
  `${cents < 0 ? "−" : ""}€${Math.floor(Math.abs(cents) / 100)}.${`${Math.abs(cents) % 100}`.padStart(2, "0")}`;
