export type MachineId = "washer" | "dishwasher" | "fridge" | "cooker" | "dryer";
export type Band = "A" | "B" | "C";
export type Noise = "hum" | "knock" | "stall" | "drip";

export const BANDS: Record<Band, { price: number; covers: string }> = {
  A: { price: 65, covers: "A clean-out or a small part" },
  B: { price: 105, covers: "One working part replaced" },
  C: { price: 165, covers: "The machine stripped down" },
};

/** Paid only when the customer decides against the repair. */
export const LOOK_FEE = 35;

export type Symptom = {
  says: string;
  part: string;
  partName: string;
  /** Where the leader line starts, in the 240 by 340 drawing. */
  at: [number, number];
  noise: Noise;
  causes: string[];
  attempt: string;
  band: Band;
};

export type Machine = {
  id: MachineId;
  name: string;
  /** With a soft hyphen for very narrow screens. */
  tab: string;
  life: number;
  priceNew: number;
  symptoms: Symptom[];
};

export const MACHINES: Machine[] = [
  {
    id: "washer",
    name: "Washing machine",
    tab: "Washing machine",
    life: 11,
    priceNew: 400,
    symptoms: [
      {
        says: "It hums but does not drain",
        part: "pump",
        partName: "Drain pump",
        at: [212, 296],
        noise: "hum",
        causes: ["A coin or sock in the pump", "A worn drain pump", "A kinked waste hose"],
        attempt:
          "Unplug it, let the water cool, then empty the filter behind the small flap. Tray and towel first.",
        band: "B",
      },
      {
        says: "It bangs when it spins",
        part: "drum",
        partName: "Drum bearings",
        at: [196, 160],
        noise: "knock",
        causes: ["Worn drum bearings", "Tired dampers under the tub", "One heavy item in a ball"],
        attempt:
          "Take half the washing out, spread the rest and spin again. Check that all four feet touch the floor.",
        band: "C",
      },
      {
        says: "It leaves a puddle in front",
        part: "seal",
        partName: "Door seal",
        at: [178, 160],
        noise: "drip",
        causes: ["A split door seal", "Hair or a coin in the fold", "Too much powder"],
        attempt:
          "Wipe all the way round inside the rubber fold, then watch a short empty wash from start to end.",
        band: "B",
      },
      {
        says: "Nothing lights up at all",
        part: "lock",
        partName: "Door lock",
        at: [222, 160],
        noise: "stall",
        causes: ["A failed door lock", "A dead socket or fuse", "The control board"],
        attempt: "Plug a lamp into the same socket. If the lamp stays dark, it is not the machine.",
        band: "B",
      },
    ],
  },
  {
    id: "dishwasher",
    name: "Dishwasher",
    tab: "Dish\u00adwasher",
    life: 10,
    priceNew: 380,
    symptoms: [
      {
        says: "Water stays in the bottom",
        part: "filter",
        partName: "Filter",
        at: [134, 256],
        noise: "drip",
        causes: ["A filter packed with food", "A blocked waste hose", "A worn drain pump"],
        attempt:
          "Lift the filter out of the floor of the machine, rinse it under the tap and lock it back in.",
        band: "A",
      },
      {
        says: "Glasses come out gritty",
        part: "arm",
        partName: "Spray arm",
        at: [196, 222],
        noise: "stall",
        causes: ["Blocked holes in the spray arm", "A tall plate in its way", "No salt left"],
        attempt:
          "Spin the arm by hand. If it catches, move the plates. If not, rinse its holes and top up the salt.",
        band: "A",
      },
      {
        says: "It hums and never starts",
        part: "pump",
        partName: "Wash pump",
        at: [214, 298],
        noise: "hum",
        causes: ["A stuck wash pump", "No water coming in", "The leak switch has tripped"],
        attempt: "Check that the tap behind it is fully open and the hose is not squashed.",
        band: "B",
      },
      {
        says: "Plates are cold and wet",
        part: "heater",
        partName: "Heater",
        at: [96, 298],
        noise: "hum",
        causes: ["A failed heater", "A failed temperature sensor", "An eco programme"],
        attempt: "Run the hottest programme once. Eco programmes dry slowly, and that is normal.",
        band: "B",
      },
    ],
  },
  {
    id: "fridge",
    name: "Fridge",
    tab: "Fridge",
    life: 13,
    priceNew: 330,
    symptoms: [
      {
        says: "It clicks, then goes quiet",
        part: "relay",
        partName: "Compressor starter",
        at: [200, 306],
        noise: "stall",
        causes: ["A failed compressor starter", "Coils thick with dust", "A tired compressor"],
        attempt:
          "Unplug it, brush the dust off the back and leave a hand's width of air behind it.",
        band: "B",
      },
      {
        says: "It runs all day, never cold",
        part: "seal",
        partName: "Door seal",
        at: [217, 120],
        noise: "drip",
        causes: ["A tired door seal", "A failed thermostat", "Ice over the cold plate"],
        attempt:
          "Shut the door on a strip of paper. If the strip slides out with no grip, the seal is tired.",
        band: "A",
      },
      {
        says: "Water under the salad drawer",
        part: "drain",
        partName: "Drain channel",
        at: [128, 268],
        noise: "drip",
        causes: ["A blocked drain hole", "Food touching the back wall", "A cracked drip tray"],
        attempt:
          "Find the small hole low on the back wall. Clear it with a cotton bud and warm water.",
        band: "A",
      },
      {
        says: "It rattles inside",
        part: "fan",
        partName: "Fan",
        at: [142, 56],
        noise: "knock",
        causes: ["Ice touching the fan", "A worn fan motor", "A bottle against the wall"],
        attempt:
          "Empty it, unplug it and leave the door open overnight, with towels down. Ice melts, a worn fan will not.",
        band: "B",
      },
    ],
  },
  {
    id: "cooker",
    name: "Electric cooker",
    tab: "Electric cooker",
    life: 15,
    priceNew: 560,
    symptoms: [
      {
        says: "Fan turns, oven stays cold",
        part: "ring",
        partName: "Fan element",
        at: [166, 172],
        noise: "stall",
        causes: ["A burnt-out fan element", "A failed thermostat", "The clock is not set"],
        attempt: "Set the clock. Many ovens will not heat until it shows a time.",
        band: "B",
      },
      {
        says: "It trips the fuse board",
        part: "base",
        partName: "Base element",
        at: [192, 246],
        noise: "hum",
        causes: ["An element leaking to earth", "Damp after cleaning", "A damaged cable"],
        attempt:
          "Turn it off at the cooker switch and leave it off. Please do not keep resetting the fuse board.",
        band: "B",
      },
      {
        says: "It scrapes as it heats",
        part: "fan",
        partName: "Fan motor",
        at: [140, 172],
        noise: "knock",
        causes: ["A worn fan motor", "A bent fan blade", "A tray against the back wall"],
        attempt: "With the oven cold, pull every shelf and tray forward and listen again.",
        band: "B",
      },
      {
        says: "The door drops open",
        part: "hinge",
        partName: "Door hinge",
        at: [218, 266],
        noise: "knock",
        causes: ["A worn door hinge", "A flattened door seal", "Crumbs baked into the hinge"],
        attempt: "With the oven cold, brush the crumbs out of both hinges and wipe the seal.",
        band: "A",
      },
    ],
  },
  {
    id: "dryer",
    name: "Tumble dryer",
    tab: "Tumble dryer",
    life: 12,
    priceNew: 420,
    symptoms: [
      {
        says: "It hums, the drum stands still",
        part: "belt",
        partName: "Drum belt",
        at: [208, 148],
        noise: "stall",
        causes: ["A snapped drum belt", "Something caught by the drum", "A weak motor"],
        attempt:
          "Unplug it and turn the drum by hand. If it spins with no effort at all, the belt has gone.",
        band: "B",
      },
      {
        says: "Clothes stay damp",
        part: "filter",
        partName: "Lint filter",
        at: [158, 214],
        noise: "hum",
        causes: ["A clogged lint filter", "A full water tank", "Lint in the condenser"],
        attempt: "Peel the lint off the filter, empty the tank and run one small load.",
        band: "A",
      },
      {
        says: "It stops after ten minutes",
        part: "cutout",
        partName: "Heat cut-out",
        at: [206, 288],
        noise: "hum",
        causes: ["A tripped heat cut-out", "Blocked air flow", "A failed sensor"],
        attempt:
          "Unplug it, let it cool and clean the filter. If you smell burning, stop using it and ring us.",
        band: "B",
      },
      {
        says: "It squeals on every turn",
        part: "rollers",
        partName: "Drum rollers",
        at: [184, 224],
        noise: "knock",
        causes: ["Worn drum rollers", "A dry belt pulley", "A coin under the drum"],
        attempt: "Take everything out and turn the drum by hand. Look for a coin or a bra wire.",
        band: "C",
      },
    ],
  },
];

export const pounds = (n: number) => `£${n}`;

export type Verdict = "repair" | "close" | "replace";

/** Our rule of thumb: what one more year costs after a repair, against one year of a new machine. */
export function weigh(machine: Machine, band: Band, age: number) {
  const left = Math.max(1, machine.life - age);
  const repairYear = Math.round(BANDS[band].price / left);
  const newYear = Math.round(machine.priceNew / machine.life);
  const verdict: Verdict =
    repairYear <= newYear * 0.85 ? "repair" : repairYear <= newYear * 1.25 ? "close" : "replace";
  return { left, repairYear, newYear, verdict };
}

export const MAX_AGE = 18;
export const AGES = Array.from({ length: MAX_AGE + 1 }, (_, year) => year);

export const DAYS = [
  { id: "mon", short: "Mon", long: "Monday", date: 11 },
  { id: "tue", short: "Tue", long: "Tuesday", date: 12 },
  { id: "wed", short: "Wed", long: "Wednesday", date: 13 },
  { id: "thu", short: "Thu", long: "Thursday", date: 14 },
  { id: "fri", short: "Fri", long: "Friday", date: 15 },
];

export const WINDOWS = [
  { id: "8", label: "8 to 10", ring: "7:30 and 9:30" },
  { id: "10", label: "10 to 12", ring: "9:30 and 11:30" },
  { id: "13", label: "1 to 3", ring: "12:30 and 2:30" },
  { id: "15", label: "3 to 5", ring: "2:30 and 4:30" },
];

export const TAKEN = new Set([
  "mon-8",
  "mon-10",
  "mon-13",
  "tue-8",
  "tue-15",
  "wed-10",
  "fri-8",
  "fri-10",
]);

export type Part = { name: string; price: number; self: boolean };

export const PARTS: { machine: string; parts: Part[] }[] = [
  {
    machine: "Washing machine",
    parts: [
      { name: "Pump filter", price: 9, self: true },
      { name: "Drain pump", price: 32, self: false },
      { name: "Door seal", price: 38, self: false },
    ],
  },
  {
    machine: "Dishwasher",
    parts: [
      { name: "Filter set", price: 16, self: true },
      { name: "Lower spray arm", price: 18, self: true },
      { name: "Heater", price: 44, self: false },
    ],
  },
  {
    machine: "Fridge",
    parts: [
      { name: "Door seal", price: 36, self: true },
      { name: "Salad drawer", price: 22, self: true },
      { name: "Compressor starter", price: 19, self: false },
    ],
  },
  {
    machine: "Electric cooker",
    parts: [
      { name: "Oven shelf", price: 17, self: true },
      { name: "Fan element", price: 29, self: false },
      { name: "Door hinge", price: 24, self: false },
    ],
  },
  {
    machine: "Tumble dryer",
    parts: [
      { name: "Lint filter", price: 15, self: true },
      { name: "Drum belt", price: 14, self: false },
      { name: "Drum rollers, pair", price: 26, self: false },
    ],
  },
];

export const USED: {
  id: MachineId;
  name: string;
  detail: string;
  done: string;
  price: number;
}[] = [
  {
    id: "washer",
    name: "Washing machine",
    detail: "8 kg, 1400 spin, 4 years old",
    done: "New pump and door seal",
    price: 185,
  },
  {
    id: "fridge",
    name: "Larder fridge",
    detail: "Under the counter, 5 years old",
    done: "New door seal",
    price: 120,
  },
  {
    id: "dryer",
    name: "Heat pump dryer",
    detail: "7 kg, 3 years old",
    done: "New belt and rollers",
    price: 210,
  },
  {
    id: "dishwasher",
    name: "Dishwasher",
    detail: "13 places, 4 years old",
    done: "New heater",
    price: 165,
  },
];

export type ErrorKind = "in" | "out" | "door";

export const ERROR_KINDS: Record<ErrorKind, { title: string; text: string; first: string }> = {
  in: {
    title: "Water is not coming in",
    text: "The machine opened its valve, waited, and the level did not rise.",
    first: "Open the tap behind it fully and straighten the hose.",
  },
  out: {
    title: "Water is not going out",
    text: "The pump ran, but the water is still there. This is the hum.",
    first: "Unplug it and clean the filter, as drawn below.",
  },
  door: {
    title: "The door is not shut",
    text: "The lock did not report back, so nothing is allowed to start.",
    first: "Look for a sleeve in the door, then push it until it clicks.",
  },
};

const WORDS: [ErrorKind, RegExp][] = [
  ["door", /door|lock|lid|latch|key|closed?\b|shut|open\b/],
  ["out", /drain|pump|filter|empty|waste|outlet|not going out|full of water|standing/],
  ["in", /tap|inlet|fill|supply|no water|water in|hose|pressure|not coming/],
];

/** Codes differ between makers, so only words are sorted. A bare code gets an honest answer. */
export function readDisplay(text: string): ErrorKind | "code" | "unknown" | null {
  const t = text.trim().toLowerCase();
  if (t.length < 2) return null;
  for (const [kind, words] of WORDS) if (words.test(t)) return kind;
  return /\d/.test(t) && t.length < 9 ? "code" : "unknown";
}

export const PLACES = [
  { name: "Averleigh", minutes: 5 },
  { name: "Hensbury", minutes: 10 },
  { name: "Coldwater End", minutes: 15 },
  { name: "Mossgate", minutes: 15 },
  { name: "Upper Dray", minutes: 20 },
  { name: "Lower Dray", minutes: 20 },
  { name: "Winterhay", minutes: 25 },
  { name: "Pike Ferry", minutes: 30 },
];
