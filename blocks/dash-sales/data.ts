import type { ThingName } from "./things";

export type Channel = "till1" | "till2" | "web";
export const channels: { id: Channel; name: string }[] = [
  { id: "till1", name: "Till 1" },
  { id: "till2", name: "Till 2" },
  { id: "web", name: "Web" },
];

export type Product = {
  id: ThingName;
  name: string;
  price: number;
  stock: number;
  /** At or under this many the row asks for a new order. */
  low: number;
  /** The supplier sells in packs of this size. */
  pack: number;
  arrives: string;
};

export const products: Product[] = [
  {
    id: "bowl",
    name: "Stoneware bowl",
    price: 18,
    stock: 46,
    low: 12,
    pack: 6,
    arrives: "Tuesday",
  },
  { id: "lamp", name: "Table lamp", price: 94, stock: 11, low: 4, pack: 2, arrives: "Friday" },
  { id: "jug", name: "Enamel jug", price: 32, stock: 5, low: 10, pack: 6, arrives: "Tuesday" },
  { id: "stool", name: "Ash stool", price: 68, stock: 14, low: 4, pack: 2, arrives: "Monday" },
  { id: "throw", name: "Wool throw", price: 85, stock: 3, low: 6, pack: 4, arrives: "Wednesday" },
  { id: "board", name: "Bread board", price: 36, stock: 22, low: 8, pack: 4, arrives: "Monday" },
  {
    id: "towel",
    name: "Linen tea towel",
    price: 14,
    stock: 63,
    low: 20,
    pack: 10,
    arrives: "Monday",
  },
];

/** Cards, matches and candles are counted together at one average price. */
export const SMALL = { id: "small", name: "Small things", price: 7 } as const;
export type Item = ThingName | typeof SMALL.id;

export type Line = { item: Item; count: number };
export type Order = { id: number; day: number; minute: number; channel: Channel; lines: Line[] };

/** Fourteen days, oldest first. The last one is today, still open. */
export const TODAY = 13;
export const NOW = 16 * 60 + 40;

const WEEKDAYS = ["Friday", "Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"];
export const days = Array.from({ length: 14 }, (_, i) => ({
  name: WEEKDAYS[i % 7],
  short: WEEKDAYS[i % 7].slice(0, 3),
  date: `${i + 5} March`,
}));

export const priceOf = (item: Item) =>
  item === SMALL.id ? SMALL.price : (products.find((p) => p.id === item)?.price ?? 0);
export const nameOf = (item: Item) =>
  item === SMALL.id ? SMALL.name : (products.find((p) => p.id === item)?.name ?? "");

/* Made-up orders, always the same ones. Swap `orders` for your own list and the screen still works. */
const PER_DAY: Record<Channel, number[]> = {
  till1: [18, 27, 14, 11, 13, 15, 17],
  till2: [12, 21, 9, 6, 8, 9, 12],
  web: [10, 12, 15, 12, 9, 11, 12],
};
const ITEMS: Item[] = ["bowl", "lamp", "jug", "stool", "throw", "board", "towel", "small"];
const LIKED: Record<Channel, number[]> = {
  till1: [20, 6, 13, 5, 5, 11, 18, 22],
  till2: [14, 9, 10, 9, 8, 9, 10, 15],
  web: [17, 12, 12, 7, 11, 10, 13, 4],
};
const SHOP_HOURS = [3, 5, 8, 10, 9, 7, 8, 9, 6];
const WEB_HOURS = [2, 5, 4, 5, 6, 8, 6, 5, 5, 6, 6, 8, 10, 9];

function makeOrders(): Order[] {
  let seed = 20270318;
  const next = (below: number) => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) % below;
  };
  const pick = (weights: number[]) => {
    let left = next(weights.reduce((a, b) => a + b, 0));
    return weights.findIndex((w) => {
      left -= w;
      return left < 0;
    });
  };
  const made: Omit<Order, "id">[] = [];
  for (let day = 0; day < 14; day++) {
    for (const { id: channel } of channels) {
      const many = PER_DAY[channel][day % 7] + next(5) - (day < 7 ? 3 : 0);
      for (let i = 0; i < many; i++) {
        const hour = channel === "web" ? 7 + pick(WEB_HOURS) : 9 + pick(SHOP_HOURS);
        const lines: Line[] = [];
        for (let n = [1, 1, 2, 2, 3][next(5)]; n > 0; n--) {
          const item = ITEMS[pick(LIKED[channel])];
          const count = priceOf(item) < 20 ? 1 + next(4) : 1;
          const had = lines.find((l) => l.item === item);
          if (had) had.count += count;
          else lines.push({ item, count });
        }
        made.push({ day, minute: hour * 60 + next(60), channel, lines });
      }
    }
  }
  return made
    .filter((o) => o.day < TODAY || o.minute <= NOW)
    .sort((a, b) => a.day - b.day || a.minute - b.minute)
    .map((o, i) => ({ ...o, id: 4100 + i }));
}
export const orders = makeOrders();

/** The rows of the day. Web orders also come in before and after the shop is open. */
export const hours = [
  { label: "Before 9", from: 0, to: 540 },
  ...Array.from({ length: 9 }, (_, i) => ({
    label: `${i + 9}:00`,
    from: (i + 9) * 60,
    to: (i + 10) * 60,
  })),
  { label: "After 18", from: 1080, to: 1440 },
];

export type Scope = { channel: Channel | null; product: ThingName | null };

/** The orders that fit, with only the lines that fit, so that every sum comes from the same list. */
export const inScope = ({ channel, product }: Scope) =>
  orders
    .filter((o) => !channel || o.channel === channel)
    .map((o) => (product ? { ...o, lines: o.lines.filter((l) => l.item === product) } : o))
    .filter((o) => o.lines.length > 0);

export const worth = (o: Order) => o.lines.reduce((a, l) => a + l.count * priceOf(l.item), 0);
export const sum = (list: Order[]) => list.reduce((a, o) => a + worth(o), 0);
export const clock = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
export const pounds = (n: number) => `£${n.toLocaleString("en-GB")}`;
