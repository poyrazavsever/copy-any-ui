/** The basket, the ways to deliver, the sums and the field checks. Money is in pence. */
export type ItemId = "mug" | "jug" | "vase";
export type DeliveryId = "standard" | "next" | "point";

export const items: { id: ItemId; name: string; note: string; price: number; photo: string }[] = [
  {
    id: "mug",
    name: "Blush mug",
    note: "300 ml",
    price: 1800,
    photo: "/blocks/checkout-page/blush.webp",
  },
  {
    id: "jug",
    name: "Dot jug",
    note: "1.2 litres",
    price: 4600,
    photo: "/blocks/checkout-page/dot.webp",
  },
  {
    id: "vase",
    name: "Stem vase",
    note: "29 cm",
    price: 3400,
    photo: "/blocks/checkout-page/stem.webp",
  },
];

export const deliveries: { id: DeliveryId; name: string; days: number; price: number }[] = [
  { id: "standard", name: "Standard", days: 3, price: 450 },
  { id: "next", name: "Next working day", days: 1, price: 850 },
  { id: "point", name: "Pick-up point", days: 2, price: 0 },
];

export const points = [
  { name: "Brightwell Books", street: "9 Mercer Street", town: "Calverton Bay", code: "ZZ9 2BK" },
  { name: "The Corner Grocer", street: "71 Linden Road", town: "Calverton Bay", code: "ZZ9 5LN" },
  { name: "North Dock Station", street: "Kiosk 2", town: "Calverton Bay", code: "ZZ9 1ND" },
];

/** The shop's today. Replace with the real date in your own project. */
export const today = Date.UTC(2027, 0, 8);
const day = 86_400_000;

/** Counts working days, Monday to Friday, from today. */
export function arrival(id: DeliveryId) {
  let left = deliveries.find((d) => d.id === id)?.days ?? 0;
  let date = today;
  while (left > 0) {
    date += day;
    const week = new Date(date).getUTCDay();
    if (week !== 0 && week !== 6) left--;
  }
  return date;
}

export const writeDate = (date: number) =>
  new Date(date).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });

export type Order = {
  name: string;
  mail: string;
  delivery: DeliveryId;
  street: string;
  town: string;
  code: string;
  point: number;
  gift: boolean;
  giftNote: string;
  pay: "card" | "later";
  card: string;
  until: string;
  digits: string;
  counts: Record<ItemId, number>;
  discount: boolean;
};

export const start: Order = {
  name: "Leila Haddad",
  mail: "leila@post.example",
  delivery: "standard",
  street: "",
  town: "",
  code: "",
  point: 0,
  gift: false,
  giftNote: "",
  pay: "card",
  card: "",
  until: "",
  digits: "",
  counts: { mug: 2, jug: 1, vase: 1 },
  discount: false,
};

export function sums(order: Order) {
  const goods = items.reduce((sum, i) => sum + i.price * order.counts[i.id], 0);
  const off = order.discount ? Math.round(goods / 10) : 0;
  const delivery = goods ? (deliveries.find((d) => d.id === order.delivery)?.price ?? 0) : 0;
  const total = goods - off + delivery;
  return { goods, off, delivery, total, tax: Math.round(total / 6) };
}

export const pounds = (pence: number) =>
  `£${(pence / 100).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export type Field = "name" | "mail" | "street" | "town" | "code" | "card" | "until" | "digits";
export type Step = "who" | "where" | "pay";

/** The only number this demo accepts. Never ask for a real card here. */
export const testCard = { card: "0000 0000 0000 0000", until: "12/30", digits: "000" };

const checks: Record<Field, (o: Order) => string> = {
  name: (o) => (o.name.trim().length < 2 ? "Write the name for the label." : ""),
  mail: (o) =>
    /^\S+@\S+\.\S+$/.test(o.mail)
      ? ""
      : "This is not a full address yet. Example: sam@post.example.",
  street: (o) =>
    /\d/.test(o.street) && /[a-z]{2}/i.test(o.street)
      ? ""
      : "Write the street and the house number.",
  town: (o) => (o.town.trim().length < 2 ? "Write the town." : ""),
  code: (o) =>
    /^[a-z]{1,2}\d[a-z\d]?\s*\d[a-z]{2}$/i.test(o.code.trim())
      ? ""
      : "Write the whole postcode. Example: ZZ9 4QT.",
  card: (o) => (o.card === testCard.card ? "" : "This demo takes sixteen zeros and nothing else."),
  until: (o) => (o.until === testCard.until ? "" : "Write 12/30."),
  digits: (o) => (o.digits === testCard.digits ? "" : "Write 000."),
};

export function fieldsOf(step: Step, o: Order): Field[] {
  if (step === "who") return ["name", "mail"];
  if (step === "where") return o.delivery === "point" ? [] : ["street", "town", "code"];
  return o.pay === "card" ? ["card", "until", "digits"] : [];
}

export function check(step: Step, o: Order) {
  const wrong: Partial<Record<Field, string>> = {};
  for (const f of fieldsOf(step, o)) {
    const text = checks[f](o);
    if (text) wrong[f] = text;
  }
  return wrong;
}

/** The address lines on the label. Empty ones are drawn as blank rules. */
export function address(o: Order) {
  if (o.delivery === "point") {
    const p = points[o.point];
    return [p.name, p.street, `${p.town} ${p.code}`];
  }
  return [o.street.trim(), o.town.trim(), o.code.trim().toUpperCase()];
}
