/** The whole price list. Change it here and the ladder, table and sums follow. */
export const plans = [
  { name: "Free", price: 0, invoices: 10, people: 1, currencies: 1 },
  { name: "Desk", price: 8, invoices: 40, people: 2, currencies: 2 },
  { name: "Room", price: 19, invoices: 150, people: 5, currencies: 4 },
  { name: "Floor", price: 42, invoices: 500, people: 12, currencies: 10 },
  { name: "House", price: 90, invoices: 2000, people: 40, currencies: 30 },
] as const;

export type Key = "invoices" | "people" | "currencies";
export type Month = Record<Key, number>;

export const keys: Key[] = ["invoices", "people", "currencies"];
export const start: Month = { invoices: 12, people: 2, currencies: 1 };
export const last = plans.length - 1;
/** A year paid at once costs this many months. */
export const yearMonths = 10;

const words: Record<Key, [string, string]> = {
  invoices: ["invoice", "invoices"],
  people: ["person", "people"],
  currencies: ["currency", "currencies"],
};

export const most = (key: Key) => plans[last][key];
export const word = (key: Key, n: number) => words[key][n === 1 ? 0 : 1];
export const number = (n: number) => n.toLocaleString("en-GB");
export const money = (n: number) => `£${number(n)}`;
export const clamp = (key: Key, n: number) => Math.min(most(key), Math.max(1, Math.round(n)));

export const planFor = (key: Key, n: number) => plans.findIndex((p) => n <= p[key]);
export const planOf = (m: Month) => Math.max(...keys.map((k) => planFor(k, m[k])));

/** Every plan is one unit wide on the ladder, whatever its limits are. */
export function toPosition(key: Key, n: number) {
  const i = planFor(key, n);
  const from = i ? plans[i - 1][key] : 0;
  return i + (n - from - 0.5) / (plans[i][key] - from);
}

export function fromPosition(key: Key, x: number) {
  const i = Math.min(last, Math.floor(x));
  const from = i ? plans[i - 1][key] : 0;
  return clamp(key, from + 1 + Math.floor((x - i) * (plans[i][key] - from)));
}

/** Which of the three numbers set the plan, in one or two plain sentences. */
export function reason(m: Month) {
  const plan = planOf(m);
  const full = keys.find((k) => m[k] === most(k));
  if (full)
    return `More than ${number(most(full))} ${word(full, 2)}? Write to big@halfsheet.example.`;
  if (!plan) return "All of it fits the free plan. No card, no end date.";
  const top = keys.filter((k) => planFor(k, m[k]) === plan);
  const rest = keys.filter((k) => !top.includes(k));
  const said = top.map((k) => `${number(m[k])} ${word(k, m[k])}`);
  const list = said.length > 1 ? `${said.slice(0, -1).join(", ")} and ${said.at(-1)}` : said[0];
  const below = Math.max(...rest.map((k) => planFor(k, m[k])));
  return `Your ${list} put you here.${rest.length ? ` The rest would fit ${plans[below].name}.` : ""}`;
}

/* The way up: along a tread, up a riser, along the next tread. */

const risers = plans.slice(1).map((p, i) => 0.2 + (0.9 * (p.price - plans[i].price)) / 48);

export const along = (x: number, plan: number) =>
  x + risers.slice(0, plan).reduce((sum, r) => sum + r, 0);

export function pointAt(distance: number) {
  let left = Math.max(0, distance);
  for (let i = 0; i < last; i++) {
    if (left <= 1) return { x: i + left, price: plans[i].price as number };
    left -= 1;
    if (left < risers[i]) {
      const rise = plans[i + 1].price - plans[i].price;
      return { x: i + 1, price: plans[i].price + (rise * left) / risers[i] };
    }
    left -= risers[i];
  }
  return { x: last + Math.min(1, left), price: plans[last].price as number };
}
