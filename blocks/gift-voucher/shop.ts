// Everything a shop changes: its name, what it sells and how long a voucher lasts.
export const SHOP = {
  name: "Fourth Chair",
  address: "8 Lindle Road, Astbeck",
  currency: "£",
  validMonths: 12,
  // your server hands out the real one after payment
  code: "FC7 K4P 29",
};

export type ServiceId = "cut" | "shave" | "both" | "amount";

export const SERVICES: { id: ServiceId; label: string; price: number }[] = [
  { id: "cut", label: "one haircut", price: 24 },
  { id: "shave", label: "a hot shave", price: 28 },
  { id: "both", label: "cut and shave", price: 46 },
];

export const AMOUNT = { min: 10, max: 200, step: 5, start: 30 };
export const MESSAGE_MAX = 64;

export type DesignId = "stripes" | "sun" | "humps" | "tiles";
export const DESIGNS: { id: DesignId; name: string }[] = [
  { id: "stripes", name: "Stripes" },
  { id: "sun", name: "Sun" },
  { id: "humps", name: "Humps" },
  { id: "tiles", name: "Tiles" },
];

export type Order = {
  service: ServiceId;
  amount: number;
  design: DesignId;
  to: string;
  from: string;
  message: string;
  date: string;
};

export const money = (n: number) => `${SHOP.currency}${n}`;

export const priceOf = (o: Pick<Order, "service" | "amount">) =>
  SERVICES.find((x) => x.id === o.service)?.price ?? o.amount;

export const goodFor = (o: Pick<Order, "service" | "amount">) =>
  SERVICES.find((x) => x.id === o.service)?.label ?? money(o.amount);

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const parts = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return y && m && d ? { y, m, d } : null;
};

export function sayDay(iso: string) {
  const p = parts(iso);
  if (!p) return "the day you pick";
  return `${DAYS[new Date(Date.UTC(p.y, p.m - 1, p.d)).getUTCDay()]} ${p.d} ${MONTHS[p.m - 1]}`;
}

/** The last day the voucher can be used, counted from the day it is given. */
export function lastDay(iso: string) {
  const p = parts(iso);
  if (!p) return "";
  const month = p.m - 1 + SHOP.validMonths;
  // 29 February and the 31st fall back to the end of a shorter month
  const end = new Date(Date.UTC(p.y, month + 1, 0)).getUTCDate();
  const t = new Date(Date.UTC(p.y, month, Math.min(p.d, end)));
  return `${t.getUTCDate()} ${MONTHS[t.getUTCMonth()]} ${t.getUTCFullYear()}`;
}
