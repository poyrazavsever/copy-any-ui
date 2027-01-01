export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export const WEEKDAY = 28;
export const WEEKEND = 32;
export const NIGHT = 145;

export const VISITS = [
  {
    id: "up",
    name: "Help with getting up",
    at: 8,
    min: 45,
    text: "Wash, dress, breakfast on the table",
  },
  { id: "shop", name: "Shopping", at: 10.5, min: 60, text: "With your parent, or with a list" },
  { id: "meal", name: "A cooked meal", at: 12.5, min: 45, text: "Cooked there, eaten in company" },
  { id: "company", name: "Company", at: 15, min: 60, text: "Cards, a walk, the photo album" },
  {
    id: "bed",
    name: "Help with going to bed",
    at: 20.5,
    min: 30,
    text: "Curtains, pyjamas, lights",
  },
] as const;
export type VisitId = (typeof VISITS)[number]["id"];

export type Plan = {
  days: Record<VisitId, number[]>;
  min: Record<VisitId, number>;
  nights: number[];
};

export const START: Plan = {
  days: { up: [0, 1, 2, 3, 4], shop: [4], meal: [1, 3], company: [1], bed: [1, 3] },
  min: { up: 45, shop: 60, meal: 45, company: 60, bed: 30 },
  nights: [],
};

/* The Tuesday on the first screen is the Tuesday of the starting plan. */
export const TUESDAY = VISITS.filter((v) => (START.days[v.id] as number[]).includes(1));

export const clock = (h: number) => {
  const t = Math.round(h * 60);
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};

export const hoursOf = (min: number) => {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
};

/* In pence: a quarter of an hour is £7 on weekdays and £8 at weekends. */
export function count(plan: Plan) {
  let min = 0;
  let pence = 0;
  let visits = 0;
  for (const v of VISITS) {
    for (const d of plan.days[v.id]) {
      visits++;
      min += plan.min[v.id];
      pence += (plan.min[v.id] / 15) * (d > 4 ? WEEKEND : WEEKDAY) * 25;
    }
  }
  pence += plan.nights.length * NIGHT * 100;
  return { min, pence, visits };
}

export const pounds = (pence: number) => `£${Math.round(pence / 100).toLocaleString("en-GB")}`;
