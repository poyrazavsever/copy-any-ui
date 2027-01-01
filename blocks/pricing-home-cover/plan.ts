/** Every price on the page comes from this file. Money is in pence, so the sums stay exact. */
export type SystemId = "boiler" | "pipes" | "wiring" | "drains" | "locks";

export const systems: {
  id: SystemId;
  name: string;
  price: number;
  covers: string;
  month: number;
  check: string;
}[] = [
  {
    id: "boiler",
    name: "Boiler",
    price: 1100,
    covers: "Boiler, radiators and heating controls",
    month: 8,
    check: "Boiler service, before you need the heating",
  },
  {
    id: "pipes",
    name: "Pipes",
    price: 600,
    covers: "Water pipes, taps and toilets",
    month: 10,
    check: "Stop tap and lagging, before the first frost",
  },
  {
    id: "wiring",
    name: "Wiring",
    price: 500,
    covers: "Fuse box, sockets, switches and fixed lights",
    month: 2,
    check: "Look at the fuse box and a test of its switches",
  },
  {
    id: "drains",
    name: "Drains",
    price: 400,
    covers: "Waste pipes and drains on your own land",
    month: 9,
    check: "Gullies cleared while the leaves come down",
  },
  {
    id: "locks",
    name: "Locks",
    price: 250,
    covers: "Locks on outside doors, and lost keys",
    month: 4,
    check: "Outside locks cleaned, oiled and tried",
  },
];

export const sizes = [
  { name: "1 or 2", label: "1 or 2 bedrooms", add: 0 },
  { name: "3", label: "3 bedrooms", add: 300 },
  { name: "4 or more", label: "4 or more bedrooms", add: 600 },
];

/** What you pay yourself towards each repair, and what that does to the price of every system. */
export const excesses = [
  { pay: 0, each: 150 },
  { pay: 25, each: 75 },
  { pay: 50, each: 0 },
  { pay: 75, each: -50 },
  { pay: 100, each: -100 },
];

export type Plan = { on: SystemId[]; size: number; excess: number; yearly: boolean };
export type Line = { key: string; text: string; pence: number };

export const start: Plan = { on: ["boiler", "pipes", "wiring"], size: 1, excess: 2, yearly: false };

const words = ["no", "one", "two", "three", "four", "five"];

/** The bill, line by line, and its total for a month or for a year. */
export function bill({ on, size, excess, yearly }: Plan) {
  const chosen = systems.filter((x) => on.includes(x.id));
  const lines: Line[] = chosen.map((x) => ({ key: x.id, text: x.name, pence: x.price }));
  if (chosen.length) {
    const { add, label } = sizes[size];
    if (add) lines.push({ key: "size", text: label, pence: add });
    const { each, pay } = excesses[excess];
    if (each)
      lines.push({
        key: "excess",
        text: pay ? `£${pay} from you per repair` : "Nothing from you per repair",
        pence: each * chosen.length,
      });
  }
  const month = lines.reduce((sum, l) => sum + l.pence, 0);
  if (yearly && month) {
    lines.push({ key: "twelve", text: "Twelve months of that", pence: month * 12 });
    lines.push({ key: "free", text: "One month free", pence: -month });
  }
  return { lines, month, total: yearly ? month * 11 : month, count: words[chosen.length] };
}

export const pounds = (pence: number) => {
  const n = Math.abs(pence) / 100;
  const text = n.toLocaleString(
    "en-GB",
    pence % 100 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {},
  );
  return `${pence < 0 ? "−" : ""}£${text}`;
};
