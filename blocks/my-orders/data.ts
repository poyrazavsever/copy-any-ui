/** Orders, the way of the parcel and the sums of a return. Money is in pence, dates are UTC. */
export type ThingId = "dot" | "stem" | "blush" | "ochre" | "ash" | "felt" | "comb" | "flower";

export const things: Record<ThingId, { name: string; price: number; photo: string; paper?: true }> =
  {
    dot: { name: "Dot jug", price: 4600, photo: "/blocks/my-orders/dot.webp" },
    stem: { name: "Stem vase", price: 3400, photo: "/blocks/my-orders/stem.webp" },
    blush: { name: "Blush mug", price: 1800, photo: "/blocks/my-orders/blush.webp" },
    ochre: { name: "Ochre jug", price: 5200, photo: "/blocks/my-orders/ochre.webp" },
    ash: { name: "Ash bar stool", price: 8800, photo: "/blocks/my-orders/rung.webp" },
    felt: { name: "Felt stool", price: 12000, photo: "/blocks/my-orders/perch-alt.webp" },
    comb: {
      name: "Combed paper",
      price: 450,
      photo: "/blocks/my-orders/paper-comb.webp",
      paper: true,
    },
    flower: {
      name: "Flower paper",
      price: 450,
      photo: "/blocks/my-orders/paper-hatip.webp",
      paper: true,
    },
  };

const day = 86_400_000;
const on = (year: number, month: number, date: number) => Date.UTC(year, month - 1, date);

/** The page's today. Use the real date in your own project. */
export const today = on(2027, 1, 11);

export type Line = { id: ThingId; count: number };
export type Order = { number: string; arrived: number; lines: Line[]; delivery: number };

export const coming = {
  number: "3127",
  lines: [
    { id: "dot", count: 1 },
    { id: "stem", count: 1 },
  ] as Line[],
  delivery: 450,
  days: [on(2027, 1, 13), on(2027, 1, 14), on(2027, 1, 15), on(2027, 1, 16)],
};

export const orders: Order[] = [
  {
    number: "3098",
    arrived: on(2026, 12, 18),
    delivery: 450,
    lines: [
      { id: "blush", count: 2 },
      { id: "comb", count: 3 },
    ],
  },
  {
    number: "3081",
    arrived: on(2026, 12, 14),
    delivery: 1200,
    lines: [{ id: "ash", count: 2 }],
  },
  {
    number: "3012",
    arrived: on(2026, 11, 10),
    delivery: 450,
    lines: [
      { id: "ochre", count: 1 },
      { id: "blush", count: 1 },
    ],
  },
  {
    number: "2874",
    arrived: on(2026, 9, 22),
    delivery: 1200,
    lines: [
      { id: "felt", count: 1 },
      { id: "flower", count: 2 },
    ],
  },
];

export const goods = (lines: Line[]) =>
  lines.reduce((sum, l) => sum + things[l.id].price * l.count, 0);

/** Things can go back for 30 days after they arrive. */
export const lastDay = (order: Order) => order.arrived + 30 * day;
export const canReturn = (order: Order) => today <= lastDay(order);

export const reasons = [
  { text: "I changed my mind", ours: false },
  { text: "The size or colour is wrong", ours: false },
  { text: "It arrived broken", ours: true },
  { text: "It is not what I ordered", ours: true },
];

export const ways = [
  { name: "Bring it to the shop", note: "2 Saffron Walk, open every day", price: 0 },
  { name: "Post it", note: "At any post counter", price: 350 },
  { name: "Have it picked up", note: "Thursday 14 January, 9 to 13", price: 600 },
];

/** A fault of ours costs the customer nothing. Otherwise the way back is taken off. */
export function refund(back: Line[], reason: number, way: number) {
  const value = goods(back);
  const fee = reasons[reason].ours ? 0 : ways[way].price;
  return { value, fee, total: Math.max(0, value - fee) };
}

export const pounds = (pence: number) =>
  `£${(pence / 100).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const write = (options: Intl.DateTimeFormatOptions) => (date: number) =>
  new Date(date).toLocaleDateString("en-GB", { ...options, timeZone: "UTC" });
export const longDay = write({ weekday: "long", day: "numeric", month: "long" });
export const shortDay = write({ weekday: "short", day: "numeric", month: "short" });
export const weekday = write({ weekday: "long" });
export const monthName = write({ month: "long" });
export const yearName = write({ year: "numeric" });
export const dayMonth = write({ day: "numeric", month: "long" });

/** The stops between the workshop and the door. `here` is the stop it has reached today. */
export const here = 2;
export function stops(arrival: number) {
  return [
    {
      name: "Workshop",
      when: shortDay(on(2027, 1, 8)),
      note: "Both pieces were checked, wrapped in paper and packed at 15:10.",
    },
    {
      name: "Sorting hall",
      when: shortDay(on(2027, 1, 9)),
      note: "It came in at 6:40 and was put on the night lorry to your town.",
    },
    {
      name: "Depot near you",
      when: "Today",
      note: `It arrived at 9:25 this morning and waits here until ${weekday(arrival)}.`,
    },
    {
      name: "In the van",
      when: shortDay(arrival),
      note: "The van leaves at 8:00. You get a message when you are the next stop but two.",
    },
    {
      name: "Your door",
      when: shortDay(arrival),
      note: "Between 12 and 16 at 31 Mallow Street. If nobody is in, it goes back to the depot overnight.",
    },
  ];
}

export function matches(order: Order, text: string) {
  const find = text.trim().toLowerCase();
  if (!find) return true;
  return (
    order.number.includes(find) ||
    monthName(order.arrived).toLowerCase().startsWith(find) ||
    order.lines.some((l) => things[l.id].name.toLowerCase().includes(find))
  );
}
