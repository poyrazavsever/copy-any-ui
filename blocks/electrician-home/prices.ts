export const PHONE = "01632 960763";
export const TEL = "tel:+441632960763";

/** Fault finding, up to one hour. */
export const VISIT = 85;
/** The safety check of a home with up to ten circuits. */
export const CHECK = 195;

export type Job = { id: string; name: string; note: string; time: string; price: number };

export const JOBS: Job[] = [
  {
    id: "visit",
    name: "Find a fault",
    note: "Small repairs in the same hour included",
    time: "up to 1 h",
    price: VISIT,
  },
  {
    id: "switch",
    name: "Light switch replaced",
    note: "Plain white, one or two way",
    time: "30 min",
    price: 58,
  },
  {
    id: "socket",
    name: "Double socket replaced",
    note: "Same place, plain white",
    time: "30 min",
    price: 65,
  },
  {
    id: "ceiling",
    name: "Ceiling light fitted",
    note: "You choose the light, we hang it",
    time: "45 min",
    price: 75,
  },
  {
    id: "cooker",
    name: "Electric cooker connected",
    note: "To a cooker circuit that is already there",
    time: "45 min",
    price: 95,
  },
  {
    id: "fan",
    name: "Bathroom fan replaced",
    note: "Quiet model with a timer",
    time: "1 h 30",
    price: 145,
  },
  {
    id: "outdoor",
    name: "Outdoor socket fitted",
    note: "Weatherproof, on the wall behind an indoor one",
    time: "2 h",
    price: 165,
  },
  {
    id: "alarms",
    name: "Two linked smoke alarms",
    note: "Mains powered, with battery backup",
    time: "2 h",
    price: 180,
  },
  {
    id: "shower",
    name: "Electric shower swapped",
    note: "Same power rating, you supply the shower",
    time: "2 h",
    price: 190,
  },
  {
    id: "board",
    name: "New fuse box",
    note: "Up to ten circuits, tested and certified",
    time: "1 day",
    price: 640,
  },
];

export const pounds = (n: number) => `£${n.toLocaleString("en-GB")}`;
export const jobById = (id: string) => JOBS.find((j) => j.id === id) ?? JOBS[0];

/* The guide price of the two bigger jobs. Every line shows on the page, so the sum can be checked. */
export const APPLIANCES = ["Oven", "Hob", "Dishwasher", "Washing machine"];
export const LENGTHS = ["Up to 10 m", "10 to 20 m", "Not sure"] as const;
export const PARKING = ["On a drive", "In a garage", "On the street"] as const;

export type Plan = {
  job: "charger" | "kitchen";
  parking: (typeof PARKING)[number];
  length: (typeof LENGTHS)[number];
  appliances: string[];
  sockets: number;
};

type Line = [name: string, price: number];

export function guide(p: Plan): Line[] {
  if (p.job === "charger") {
    const lines: Line[] = [["7 kW charger, fitted and tested", 940]];
    if (p.length === "10 to 20 m") lines.push(["Longer cable run", 160]);
    return lines;
  }
  const lines: Line[] = [["New kitchen circuits, tested", 680]];
  if (p.sockets) lines.push([`Double sockets, ${p.sockets} at £90`, p.sockets * 90]);
  if (p.appliances.length)
    lines.push([`Appliances connected, ${p.appliances.length} at £95`, p.appliances.length * 95]);
  return lines;
}

export const sum = (lines: Line[]) => lines.reduce((t, [, n]) => t + n, 0);
