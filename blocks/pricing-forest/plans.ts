export type Plan = {
  id: string;
  name: string;
  who: string;
  /** Pounds a month. */
  monthly: number;
  /** Percent of every payment. */
  rate: number;
  features: string[];
};

export type Group = { name: string; rows: { name: string; values: (string | boolean)[] }[] };

export const MIN = 500;
export const MAX = 10000;
export const STEP = 100;

/** Rounded to whole pounds, so what you keep and what it costs always add up to the takings. */
export const costOf = (p: Plan, takings: number) =>
  Math.round(p.monthly + (takings * p.rate) / 100);

export const pounds = (n: number) => `£${n.toLocaleString("en-GB")}`;

export const cheapest = (plans: Plan[], takings: number) => {
  const exact = plans.map((p) => p.monthly + (takings * p.rate) / 100);
  return exact.indexOf(Math.min(...exact));
};

/** Takings at which the next plan becomes the cheaper one. */
export const crossings = (plans: Plan[]) =>
  plans.slice(1).map((p, i) => ((p.monthly - plans[i].monthly) / (plans[i].rate - p.rate)) * 100);
