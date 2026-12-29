/** Everything a plumber would change first: words, districts and prices. All prices in £, VAT included. */

export const PHONE = "01632 960529";
export const PHONE_HREF = "tel:01632960529";

export type FaultId = "burst" | "drain" | "cold";
export type ValveKind = "wheel" | "slot" | "lever";

export type Fault = {
  id: FaultId;
  name: string;
  valve: ValveKind;
  valveName: string;
  where: string;
  hint: string;
  done: string;
  steps: { title: string; text: string }[];
};

export const faults: Fault[] = [
  {
    id: "burst",
    name: "Burst pipe",
    valve: "wheel",
    valveName: "The stop valve",
    where:
      "Usually under the kitchen sink, where the mains comes in. If not, try the hall cupboard.",
    hint: "Turn it clockwise",
    done: "The water is off",
    steps: [
      {
        title: "Shut the stop valve",
        text: "Clockwise until it stops. If it is stiff, do not force it. Ring us.",
      },
      {
        title: "Open the cold taps",
        text: "That empties the pipes. Switch off the boiler and any immersion heater.",
      },
      {
        title: "Keep clear of wet electrics",
        text: "Switch off at the fuse box only if you can reach it with dry hands and dry feet.",
      },
    ],
  },
  {
    id: "drain",
    name: "Blocked drain",
    valve: "slot",
    valveName: "The isolating valve",
    where:
      "On the thin pipe that feeds the toilet. Slot along the pipe is open, slot across is shut.",
    hint: "A quarter turn, with a screwdriver",
    done: "The toilet cannot refill",
    steps: [
      {
        title: "Stop adding water",
        text: "Do not flush again. Shut the small valve and turn off the washing machine.",
      },
      {
        title: "Try a plunger",
        text: "In a sink, hold a wet cloth over the overflow and plunge for a minute. No drain cleaner, please.",
      },
      {
        title: "See who else has it",
        text: "Neighbours blocked too? It may be a shared sewer, so ring your water company first.",
      },
    ],
  },
  {
    id: "cold",
    name: "No hot water",
    valve: "lever",
    valveName: "The filling loop",
    where:
      "Smell gas? Stop here. Touch no switches, go outside and ring the gas emergency line from there.",
    hint: "Close it between 1 and 1.5 bar",
    done: "The loop is shut",
    steps: [
      {
        title: "Read the pressure gauge",
        text: "Under 1 bar when cold? Open the loop under the boiler slowly, as its manual shows, then shut it.",
      },
      {
        title: "Check the easy things",
        text: "Power to the boiler, the timer, the room thermostat, and credit on a prepay meter.",
      },
      {
        title: "Reset it once, only once",
        text: "If the boiler locks out again, leave it off and ring us. It is telling you something.",
      },
    ],
  },
];

export type Band = {
  id: "day" | "evening" | "night";
  name: string;
  from: number;
  to: number;
  callOut: number;
  quarter: number;
  /** Minutes added to the first and last minute of the arrival window. */
  slower: [number, number];
};

export const bands: Band[] = [
  { id: "day", name: "Day", from: 8, to: 18, callOut: 65, quarter: 16, slower: [0, 0] },
  { id: "evening", name: "Evening", from: 18, to: 22, callOut: 95, quarter: 22, slower: [10, 15] },
  { id: "night", name: "Night", from: 22, to: 8, callOut: 140, quarter: 32, slower: [15, 30] },
];

export const bandAt = (hour: number): Band =>
  bands.find((b) =>
    b.from < b.to ? hour >= b.from && hour < b.to : hour >= b.from || hour < b.to,
  ) ?? bands[0];

/** The call-out covers the drive and the first 30 minutes; after that every started quarter counts. */
export const visitPrice = (hour: number, minutes: number) => {
  const band = bandAt(hour);
  return band.callOut + Math.ceil(Math.max(0, minutes - 30) / 15) * band.quarter;
};

export const districts = [
  { name: "Old Quay", window: [20, 35] },
  { name: "Millrace", window: [25, 40] },
  { name: "The Lanes", window: [30, 50] },
  { name: "Fallow Hill", window: [35, 55] },
  { name: "Upper Sedge", window: [45, 70] },
];

export const windowFor = (district: number, hour: number): [number, number] => {
  const [a, b] = districts[district].window;
  const [x, y] = bandAt(hour).slower;
  return [a + x, b + y];
};

export const clock = (minutes: number) => {
  const m = ((minutes % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

export const jobs = [
  { id: "tap", name: "Dripping tap", note: "New washer or cartridge", price: 72 },
  { id: "cistern", name: "Toilet that keeps running", note: "New fill or flush valve", price: 84 },
  { id: "sink", name: "Slow sink or basin", note: "Trap and waste cleared", price: 78 },
  { id: "isolator", name: "New isolating valve", note: "So next time is easier", price: 68 },
  { id: "washer", name: "Washing machine connected", note: "To pipes already there", price: 65 },
  { id: "outside", name: "Outside tap", note: "With its own valve indoors", price: 145 },
];
export const SECOND_JOB_OFF = 15;

export const jobsTotal = (ids: string[]) => {
  const picked = jobs.filter((j) => ids.includes(j.id));
  const off = Math.max(0, picked.length - 1) * SECOND_JOB_OFF;
  return { count: picked.length, off, total: picked.reduce((t, j) => t + j.price, 0) - off };
};

/** Rooms in centimetres. The plan is drawn from the same numbers. */
export const rooms = [
  { id: "small", name: "Small", area: 4, w: 180, d: 220, work: 3200, walls: 1380, days: 6 },
  { id: "middle", name: "Middle", area: 6, w: 220, d: 270, work: 3900, walls: 1690, days: 7 },
  { id: "large", name: "Large", area: 9, w: 300, d: 300, work: 4900, walls: 2070, days: 9 },
];
export type Refit = { room: number; shower: boolean; walls: boolean; move: boolean };

export const refitLines = ({ room, shower, walls, move }: Refit) => {
  const r = rooms[room];
  const lines = [
    { name: "Strip out, pipework, fitting", price: r.work },
    { name: shower ? "Shower, toilet, basin" : "Bath, toilet, basin", price: shower ? 1350 : 1100 },
    { name: `Floor tiles, ${r.area} m²`, price: r.area * 95 },
  ];
  if (walls) lines.push({ name: "Wall tiles, full height", price: r.walls });
  if (move) lines.push({ name: "Toilet moved, new soil pipe", price: 620 });
  const total = lines.reduce((t, l) => t + l.price, 0);
  const round = (n: number) => Math.round(n / 50) * 50;
  return {
    lines,
    total,
    low: round(total * 0.9),
    high: round(total * 1.1),
    days: r.days + (walls ? 3 : 0) + (move ? 1 : 0),
  };
};

export const pounds = (n: number) => `£${n.toLocaleString("en-GB")}`;
