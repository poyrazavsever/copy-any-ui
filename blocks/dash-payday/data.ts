export type Group = "Software" | "People" | "Office";

export type Service = {
  id: string;
  name: string;
  kind: string;
  group: Group;
  unit: [one: string, many: string];
  plans: { name: string; price: number }[];
  plan: number;
  count: number;
  day: number;
  from: number;
  on: boolean;
};

export const groups = ["All", "Software", "People", "Office"] as const;
export const budget = 16000;
export const days = 28;

/** What is in each account on the first of the month. */
export const accounts = [
  { name: "Card", open: 640 },
  { name: "Everyday", open: 1200 },
  { name: "Reserve", open: 900 },
];

export const crew = ["IV", "TB", "RO", "NA", "BK", "ML", "JS", "AD", "PE", "CW", "LU", "HG"];

const plans = (...list: [string, number][]) => list.map(([name, price]) => ({ name, price }));

export const services: Service[] = [
  {
    id: "tanglo",
    name: "Tanglo",
    kind: "Shared drawings",
    group: "Software",
    unit: ["seat", "seats"],
    plans: plans(["Solo", 9], ["Team", 15], ["Studio", 24]),
    plan: 2,
    count: 8,
    day: 18,
    from: 1,
    on: true,
  },
  {
    id: "drawerly",
    name: "Drawerly",
    kind: "File storage",
    group: "Software",
    unit: ["seat", "seats"],
    plans: plans(["Small", 4], ["Medium", 7], ["Large", 12]),
    plan: 1,
    count: 12,
    day: 3,
    from: 0,
    on: true,
  },
  {
    id: "oatline",
    name: "Oatline",
    kind: "Payroll",
    group: "People",
    unit: ["person", "people"],
    plans: plans(["Basic", 6], ["Plus", 11], ["Full", 18]),
    plan: 1,
    count: 12,
    day: 26,
    from: 1,
    on: true,
  },
  {
    id: "murmel",
    name: "Murmel",
    kind: "Phone and calls",
    group: "Software",
    unit: ["line", "lines"],
    plans: plans(["Local", 10], ["Europe", 16], ["World", 23]),
    plan: 1,
    count: 6,
    day: 11,
    from: 0,
    on: true,
  },
  {
    id: "broomsby",
    name: "Broomsby",
    kind: "Cleaning",
    group: "Office",
    unit: ["visit", "visits"],
    plans: plans(["Quick", 38], ["Full", 62], ["Deep", 95]),
    plan: 1,
    count: 8,
    day: 5,
    from: 1,
    on: true,
  },
  {
    id: "beanpost",
    name: "Beanpost",
    kind: "Coffee and fruit",
    group: "Office",
    unit: ["box", "boxes"],
    plans: plans(["Small", 24], ["Middle", 39], ["Big", 58]),
    plan: 1,
    count: 4,
    day: 14,
    from: 0,
    on: true,
  },
];

export const cost = (v: Service) => v.plans[v.plan].price * v.count;

export const money = (n: number) => String(Math.abs(n)).replace(/\B(?=(\d{3})+$)/g, ",");

export const nth = (d: number) =>
  d % 10 === 1 && d !== 11
    ? "st"
    : d % 10 === 2 && d !== 12
      ? "nd"
      : d % 10 === 3 && d !== 13
        ? "rd"
        : "th";

/** What each account holds once everything due up to that day has gone out. */
export const leftOn = (list: Service[], day: number) =>
  accounts.map((a, i) =>
    list.reduce((sum, v) => (v.on && v.from === i && v.day <= day ? sum - cost(v) : sum), a.open),
  );
