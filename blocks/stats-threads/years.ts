export type Year = {
  year: number;
  repaired: number;
  kilos: number;
  volunteers: number;
  /** Average cost of one repair, in pence. */
  cost: number;
};

/* Swap these rows for your own. Everything on the board follows from them. */
export const years: Year[] = [
  { year: 2021, repaired: 1284, kilos: 4310, volunteers: 18, cost: 960 },
  { year: 2022, repaired: 1967, kilos: 6580, volunteers: 26, cost: 890 },
  { year: 2023, repaired: 2705, kilos: 9240, volunteers: 37, cost: 820 },
  { year: 2024, repaired: 3468, kilos: 11730, volunteers: 45, cost: 780 },
  { year: 2025, repaired: 4190, kilos: 14650, volunteers: 52, cost: 710 },
];

const whole = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, ",");
const pounds = (pence: number) => `£${(pence / 100).toFixed(2)}`;

export type Row = {
  id: "repaired" | "volunteers" | "kilos" | "cost";
  value: string;
  label: string;
  change: string;
};

/** The four figures of one year in words, each with its step from the year before. */
export function rowsOf(index: number): Row[] {
  const now = years[index];
  const old = years[index - 1];
  const step = (key: keyof Year) => (old ? now[key] - old[key] : 0);
  const since = (text: string) => (old ? text : "Our first year");
  return [
    {
      id: "repaired",
      value: whole(now.repaired),
      label: "things repaired",
      change: since(`${whole(step("repaired"))} more than in ${old?.year}`),
    },
    {
      id: "volunteers",
      value: whole(now.volunteers),
      label: "volunteers",
      change: since(`${whole(step("volunteers"))} new at the bench`),
    },
    {
      id: "kilos",
      value: whole(now.kilos),
      label: "kilos kept out of the bin",
      change: since(`About ${(now.kilos / now.repaired).toFixed(1)} kg a repair`),
    },
    {
      id: "cost",
      value: pounds(now.cost),
      label: "average cost of a repair",
      change: since(`${-step("cost")}p less than in ${old?.year}`),
    },
  ];
}
