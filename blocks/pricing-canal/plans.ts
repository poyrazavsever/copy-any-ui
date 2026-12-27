/** All money is counted in pence, so nothing is ever rounded. A year costs ten months. */
export type Plan = {
  id: string;
  name: string;
  from: number;
  to: number;
  /** Pence per seat and month. */
  seat: number;
  gets: string[];
};

export const plans: Plan[] = [
  {
    id: "basin",
    name: "Basin",
    from: 1,
    to: 5,
    seat: 600,
    gets: ["One shared rota", "Shift swaps", "Reminders by text"],
  },
  {
    id: "reach",
    name: "Reach",
    from: 6,
    to: 24,
    seat: 500,
    gets: ["All of Basin", "Time off and sick days", "Hours ready for payroll"],
  },
  {
    id: "summit",
    name: "Summit",
    from: 25,
    to: 60,
    seat: 480,
    gets: ["All of Reach", "As many sites as you run", "A person on the phone"],
  },
];

export const least = plans[0].from;
export const most = plans[plans.length - 1].to;

export const planOf = (seats: number) => plans.findIndex((p) => seats <= p.to);

/** How far along its own plan a team is, 0 to 1. */
export const along = (seats: number) => {
  const p = plans[planOf(seats)];
  return (seats - p.from) / (p.to - p.from);
};

export const seatsAt = (plan: number, f: number) => {
  const p = plans[plan];
  return p.from + Math.round(Math.min(1, Math.max(0, f)) * (p.to - p.from));
};

const months = (yearly: boolean) => (yearly ? 10 : 1);
export const seatPrice = (plan: number, yearly: boolean) => plans[plan].seat * months(yearly);
export const total = (seats: number, yearly: boolean) => seats * seatPrice(planOf(seats), yearly);
export const saved = (seats: number) => 12 * total(seats, false) - total(seats, true);

export const pounds = (pence: number) =>
  `£${(pence / 100).toLocaleString("en-GB", {
    minimumFractionDigits: pence % 100 ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
