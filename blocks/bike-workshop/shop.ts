/** Prices, faults and dates of the workshop. Everything on the page that costs money reads this file. */

export const pounds = (n: number) => `£${n}`;

export type Job = { name: string; price: number; teeth: number; text: string; plus?: string };

export const jobs: Job[] = [
  { name: "Puncture", price: 14, teeth: 12, text: "New tube, checked rim, while you wait." },
  { name: "Brake set-up", price: 16, teeth: 14, text: "Front and back, pads in line." },
  { name: "Gear tune", price: 18, teeth: 16, text: "Hanger straight, every shift clean." },
  { name: "Wheel trued", price: 20, teeth: 19, text: "To 0.2 mm, side to side and round." },
  { name: "Small service", price: 48, teeth: 23, text: "Brakes, gears, both wheels, a wash." },
  {
    name: "Wheel built",
    price: 75,
    teeth: 28,
    text: "Laced, tensioned, stressed.",
    plus: "and parts",
  },
  { name: "Full service", price: 130, teeth: 34, text: "Down to the bare frame and back." },
];

export type Line = { name: string; price: number };
export type Fault = {
  when: string;
  cause: string;
  lines: Line[];
  /** True when there is nothing for us to do. */
  free?: boolean;
};
export type Noise = { id: string; verb: string; faults: Fault[] };

const setUp: Line = { name: "Brake set-up", price: 16 };
const tune: Line = { name: "Gear tune", price: 18 };

export const noises: Noise[] = [
  {
    id: "clicks",
    verb: "clicks",
    faults: [
      {
        when: "once every pedal turn",
        cause: "A pedal or a chainring bolt has worked loose. It is nearly always the pedal.",
        lines: [{ name: "Pedals and ring bolts greased and tightened", price: 12 }],
      },
      {
        when: "when I push hard",
        cause:
          "The bearing between the cranks is worn. It will not fail today, but it will get louder.",
        lines: [
          { name: "Sealed bottom bracket", price: 28 },
          { name: "Fitting", price: 24 },
        ],
      },
      {
        when: "when I stop pedalling",
        cause: "That is the freewheel. It is meant to do that, and we like it too.",
        lines: [],
        free: true,
      },
    ],
  },
  {
    id: "squeals",
    verb: "squeals",
    faults: [
      {
        when: "every time I brake",
        cause: "The pads have gone hard and shiny, so they sing instead of grip.",
        lines: [{ name: "Brake pads, two pairs", price: 22 }, setUp],
      },
      {
        when: "only in the wet",
        cause:
          "Road dirt on the rim. We clean it and set the pads so the front edge touches first.",
        lines: [setUp],
      },
    ],
  },
  {
    id: "rubs",
    verb: "rubs",
    faults: [
      {
        when: "once every wheel turn",
        cause: "The rim has a bend and touches the pad each time it comes round. Try one below.",
        lines: [{ name: "Wheel trued", price: 20 }],
      },
      {
        when: "all the time",
        cause: "The brake sits off to one side. Small screw, big difference.",
        lines: [setUp],
      },
    ],
  },
  {
    id: "skips",
    verb: "skips",
    faults: [
      {
        when: "when I push hard",
        cause: "The chain has stretched and worn the cogs to match. They have to go together.",
        lines: [{ name: "Chain", price: 24 }, { name: "Cassette", price: 36 }, tune],
      },
      {
        when: "after I change gear",
        cause: "The cable has settled and the chain sits between two cogs.",
        lines: [{ name: "Gear cable", price: 6 }, tune],
      },
    ],
  },
  {
    id: "grinds",
    verb: "grinds",
    faults: [
      {
        when: "when I steer",
        cause: "Water has got into the headset. The bearings are cheap, the frame is not.",
        lines: [
          { name: "Headset bearings", price: 18 },
          { name: "Fitting", price: 26 },
        ],
      },
      {
        when: "when the wheel spins",
        cause: "The hub is dry. New bearings, new grease, and it will spin for minutes.",
        lines: [
          { name: "Hub bearings", price: 14 },
          { name: "Hub service", price: 22 },
        ],
      },
    ],
  },
  {
    id: "rattles",
    verb: "rattles",
    faults: [
      {
        when: "over every bump",
        cause: "Something is loose. We go over every bolt on the bike with a torque wrench.",
        lines: [{ name: "Bolt check", price: 10 }],
      },
      {
        when: "only with a bottle in",
        cause: "Two bolts on the bottle cage. A 4 mm key, two minutes, and you can do it at home.",
        lines: [],
        free: true,
      },
    ],
  },
];

export const extras: Line[] = [
  { name: "Wash and dry", price: 12 },
  { name: "Two new tubes", price: 16 },
];

export const total = (lines: Line[]) => lines.reduce((sum, l) => sum + l.price, 0);

/** The week of 4 May 2027. Five hooks a day. */
export const HOOKS = 5;
export const week = [
  { id: "tue", day: "Tuesday", date: "4 May", taken: 5, ready: "Friday 7 May" },
  { id: "wed", day: "Wednesday", date: "5 May", taken: 3, ready: "Friday 7 May" },
  { id: "thu", day: "Thursday", date: "6 May", taken: 4, ready: "Saturday 8 May" },
  { id: "fri", day: "Friday", date: "7 May", taken: 1, ready: "Tuesday 11 May" },
  { id: "sat", day: "Saturday", date: "8 May", taken: 2, ready: "Wednesday 12 May" },
];

export const slots = (day: string) =>
  day === "sat"
    ? ["9.00 to 10.30", "12.00 to 13.00", "14.30 to 16.00"]
    : ["7.30 to 9.00", "12.00 to 13.00", "17.00 to 18.30"];

export const EVENING = 28;
export const ALL_FOUR = 96;
export const evenings = [
  { date: "13 May", title: "Tyres and tubes", text: "Bring a flat. Leave without one." },
  { date: "20 May", title: "Brakes", text: "Pads, cables, and stopping before the kerb." },
  { date: "27 May", title: "Gears", text: "Two screws and what they really do." },
  { date: "3 June", title: "Wheels", text: "Lace one, true one, spin it for ten minutes." },
];
export const coursePrice = (count: number) =>
  count === evenings.length ? ALL_FOUR : count * EVENING;
