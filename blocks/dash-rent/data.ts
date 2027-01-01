export type HouseId = "fennel" | "garnet";
export type RepairState = "new" | "booked" | "done";
export type Repair = { id: string; flat: string; what: string; told: string; state: RepairState };
export type Payment = { id: number; flat: string; amount: number; day: number };

export type Flat = {
  id: string;
  house: HouseId;
  number: number;
  tenant: string;
  since: string;
  rent: number;
  /** Day of the month on which the rent of October to February was complete. */
  past: [number, number, number, number, number];
};

/** Today is Monday 8 March 2027, rent is due on the 1st. */
export const TODAY = 8;
export const GRACE = 5;
export const PAST_MONTHS = ["Oct", "Nov", "Dec", "Jan", "Feb"];
export const STATES: { id: RepairState; label: string }[] = [
  { id: "new", label: "New" },
  { id: "booked", label: "Booked" },
  { id: "done", label: "Done" },
];
export const VISITS = ["Tue 9 March, 9:00", "Thu 11 March, 14:00", "Fri 12 March, 10:30"];

export const houses: { id: HouseId; name: string; floors: number }[] = [
  { id: "fennel", name: "9 Fennel Street", floors: 4 },
  { id: "garnet", name: "31 Garnet Road", floors: 3 },
];

const flat = (
  house: HouseId,
  number: number,
  tenant: string,
  since: string,
  rent: number,
  past: Flat["past"],
): Flat => ({ id: `${house}-${number}`, house, number, tenant, since, rent, past });

export const flats: Flat[] = [
  flat("fennel", 1, "Amadou Sarr", "May 2024", 640, [1, 1, 2, 1, 1]),
  flat("fennel", 2, "Signe Aalto", "September 2025", 640, [2, 1, 1, 4, 1]),
  flat("fennel", 3, "Rhiannon Pugh", "June 2022", 695, [1, 1, 1, 1, 1]),
  flat("fennel", 4, "Luca Ferrante", "August 2025", 695, [1, 3, 2, 11, 6]),
  flat("fennel", 5, "Dilnoza Karimova", "January 2024", 695, [3, 3, 3, 3, 3]),
  flat("fennel", 6, "Owen Tiller", "April 2023", 720, [1, 1, 1, 2, 1]),
  flat("fennel", 7, "Hana Ishikawa", "October 2023", 720, [1, 2, 1, 1, 2]),
  flat("fennel", 8, "Beatrix Vogel", "March 2021", 760, [1, 1, 1, 1, 1]),
  flat("garnet", 1, "Mireille Kanza", "July 2024", 810, [5, 4, 5, 5, 4]),
  flat("garnet", 2, "Joost de Wit", "February 2025", 810, [1, 1, 1, 1, 1]),
  flat("garnet", 3, "Farid Nazari", "November 2022", 845, [1, 1, 3, 1, 1]),
  flat("garnet", 4, "Clodagh Hennessy", "June 2025", 845, [2, 8, 9, 7, 12]),
  flat("garnet", 5, "Mei Tan", "September 2024", 880, [1, 1, 1, 1, 2]),
  flat("garnet", 6, "Stefan Ilić", "May 2023", 880, [1, 2, 1, 1, 1]),
];

const first: [string, number, number][] = [
  ["fennel-1", 640, 1],
  ["fennel-2", 640, 2],
  ["fennel-3", 695, 1],
  ["fennel-4", 300, 3],
  ["fennel-5", 695, 3],
  ["fennel-7", 720, 1],
  ["fennel-8", 760, 1],
  ["garnet-1", 810, 4],
  ["garnet-2", 810, 1],
  ["garnet-3", 845, 1],
  ["garnet-5", 500, 2],
  ["garnet-6", 880, 1],
];
export const payments: Payment[] = first.map(([id, amount, day], i) => ({
  id: i + 1,
  flat: id,
  amount,
  day,
}));

export const repairs: Repair[] = [
  {
    id: "r1",
    flat: "fennel-4",
    what: "Kitchen tap drips",
    told: "It started on Friday. A bowl catches it for now.",
    state: "new",
  },
  {
    id: "r2",
    flat: "fennel-2",
    what: "Bathroom fan is loud",
    told: "It rattles for a minute, then it goes quiet.",
    state: "booked",
  },
  {
    id: "r3",
    flat: "garnet-1",
    what: "Front door sticks",
    told: "Mostly when it has rained.",
    state: "new",
  },
  {
    id: "r4",
    flat: "garnet-4",
    what: "Bedroom radiator stays cold",
    told: "The other three are warm.",
    state: "new",
  },
  {
    id: "r5",
    flat: "fennel-8",
    what: "Loft hatch hinge",
    told: "One screw has come out.",
    state: "done",
  },
];

export const money = (n: number) => `£${n.toLocaleString("en-GB")}`;
export const ordinal = (n: number) =>
  `${n}${n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th"}`;
export const houseName = (id: HouseId) => houses.find((h) => h.id === id)?.name ?? "";

export type Standing = { state: "paid" | "part" | "late"; paid: number; left: number; day: number };
export function standing(f: Flat, all: Payment[]): Standing {
  const own = all.filter((p) => p.flat === f.id);
  const paid = own.reduce((sum, p) => sum + p.amount, 0);
  const left = f.rent - paid;
  const day = own.reduce((last, p) => Math.max(last, p.day), 0);
  return { state: left === 0 ? "paid" : paid > 0 ? "part" : "late", paid, left, day };
}

export function letter(f: Flat, now: Standing) {
  const name = f.tenant.split(" ")[0];
  const sum =
    now.state === "part"
      ? `Thank you for the ${money(now.paid)} on ${ordinal(now.day)} March. ${money(now.left)} of this month's rent is still open.`
      : `The March rent of ${money(f.rent)} has not reached me yet.`;
  return `Hello ${name},\n\n${sum} Could you send it this week, or tell me which day suits you?\n\nIf something is in the way, just write back.\n\nGwen`;
}
