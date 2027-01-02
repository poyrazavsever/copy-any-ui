/** Everything the page knows about Veltenalp. Change the numbers here; sums follow by themselves. */

export const VILLAGE = 1120;
export const MIDDLE = 1780;
export const SUMMIT = 2340;

type Point = [x: number, y: number];
export type Grade = "blue" | "red" | "black";

export type Lift = {
  id: string;
  name: string;
  kind: "Gondola" | "Chairlift" | "Carpet";
  minutes: number;
  open: boolean;
  /** Bottom and top station on the drawing. */
  from: Point;
  to: Point;
};

export type Run = {
  id: number;
  name: string;
  grade: Grade;
  km: number;
  top: number;
  bottom: number;
  open: boolean;
  note: string;
  points: Point[];
  /** Where its number sits: the index of one of the points. */
  badge: number;
};

export const LIFTS: Lift[] = [
  {
    id: "village",
    name: "Village gondola",
    kind: "Gondola",
    minutes: 8,
    open: true,
    from: [620, 640],
    to: [470, 337],
  },
  {
    id: "summit",
    name: "Summit gondola",
    kind: "Gondola",
    minutes: 6,
    open: true,
    from: [470, 337],
    to: [640, 86],
  },
  {
    id: "sunny",
    name: "Sunny chair",
    kind: "Chairlift",
    minutes: 7,
    open: true,
    from: [250, 484],
    to: [385, 263],
  },
  {
    id: "wood",
    name: "Wood chair",
    kind: "Chairlift",
    minutes: 6,
    open: true,
    from: [760, 539],
    to: [690, 346],
  },
  {
    id: "north",
    name: "North chair",
    kind: "Chairlift",
    minutes: 7,
    open: false,
    from: [860, 397],
    to: [895, 163],
  },
  {
    id: "mouse",
    name: "Mouse carpet",
    kind: "Carpet",
    minutes: 2,
    open: true,
    from: [800, 656],
    to: [888, 636],
  },
];

export const RUNS: Run[] = [
  {
    id: 1,
    name: "Mouse Meadow",
    grade: "blue",
    km: 0.2,
    top: 1150,
    bottom: 1120,
    open: true,
    note: "Flat at the end, so nobody needs to know how to stop yet.",
    points: [
      [888, 636],
      [892, 664],
      [850, 674],
      [800, 656],
    ],
    badge: 2,
  },
  {
    id: 2,
    name: "Long Way Home",
    grade: "blue",
    km: 5.5,
    top: MIDDLE,
    bottom: VILLAGE,
    open: true,
    note: "The one for the last hour. Wide, slow, and it ends by the soup.",
    points: [
      [470, 337],
      [472, 396],
      [428, 446],
      [500, 500],
      [432, 556],
      [520, 606],
      [620, 640],
    ],
    badge: 3,
  },
  {
    id: 3,
    name: "Sunny Side",
    grade: "blue",
    km: 3.6,
    top: 1940,
    bottom: 1460,
    open: true,
    note: "Sun from ten in the morning. Good for second and third days.",
    points: [
      [385, 263],
      [316, 292],
      [284, 344],
      [226, 384],
      [212, 440],
      [250, 484],
    ],
    badge: 3,
  },
  {
    id: 4,
    name: "Meadow Link",
    grade: "blue",
    km: 1.3,
    top: 1940,
    bottom: MIDDLE,
    open: true,
    note: "Gets you from the Sunny chair back to the middle station.",
    points: [
      [385, 263],
      [404, 302],
      [436, 318],
      [470, 337],
    ],
    badge: 1,
  },
  {
    id: 5,
    name: "Lamplight",
    grade: "blue",
    km: 1.7,
    top: 1340,
    bottom: VILLAGE,
    open: true,
    note: "Through the trees to the village, lit until six on Fridays.",
    points: [
      [760, 539],
      [744, 582],
      [690, 596],
      [660, 626],
      [620, 640],
    ],
    badge: 2,
  },
  {
    id: 6,
    name: "Postman",
    grade: "red",
    km: 2.6,
    top: SUMMIT,
    bottom: MIDDLE,
    open: true,
    note: "From the very top, with the whole valley in front of you.",
    points: [
      [640, 86],
      [622, 150],
      [632, 204],
      [574, 246],
      [560, 292],
      [470, 337],
    ],
    badge: 3,
  },
  {
    id: 7,
    name: "Cold Spoon",
    grade: "red",
    km: 1.5,
    top: MIDDLE,
    bottom: 1460,
    open: true,
    note: "A short, even pitch. Teenagers do it nine times in a row.",
    points: [
      [470, 337],
      [412, 372],
      [360, 384],
      [332, 436],
      [250, 484],
    ],
    badge: 3,
  },
  {
    id: 8,
    name: "Woodcutter",
    grade: "red",
    km: 1.9,
    top: 1760,
    bottom: 1340,
    open: true,
    note: "Between the larches, out of the wind on a grey day.",
    points: [
      [690, 346],
      [640, 390],
      [668, 440],
      [652, 492],
      [704, 528],
      [760, 539],
    ],
    badge: 2,
  },
  {
    id: 9,
    name: "Big Larch",
    grade: "red",
    km: 4.6,
    top: SUMMIT,
    bottom: 1340,
    open: true,
    note: "A thousand metres down without a lift in between.",
    points: [
      [640, 86],
      [676, 176],
      [712, 244],
      [760, 300],
      [756, 366],
      [806, 436],
      [800, 496],
      [760, 539],
    ],
    badge: 4,
  },
  {
    id: 10,
    name: "North Wall",
    grade: "black",
    km: 1.9,
    top: SUMMIT,
    bottom: 1650,
    open: false,
    note: "Closed with the North chair, which is the only way back up.",
    points: [
      [640, 86],
      [704, 160],
      [770, 224],
      [796, 286],
      [846, 330],
      [860, 397],
    ],
    badge: 3,
  },
  {
    id: 11,
    name: "Chimney",
    grade: "black",
    km: 1.5,
    top: 2160,
    bottom: 1650,
    open: false,
    note: "Closed until the wind on the ridge drops.",
    points: [
      [895, 163],
      [934, 226],
      [918, 286],
      [940, 340],
      [860, 397],
    ],
    badge: 2,
  },
];

export const liftsOpen = LIFTS.filter((lift) => lift.open).length;
export const runsOpen = RUNS.filter((run) => run.open).length;
export const totalKm = Math.round(RUNS.reduce((sum, run) => sum + run.km * 10, 0)) / 10;

export const metres = (value: number) => `${value.toLocaleString("en-GB")} m`;
export const euros = (value: number) => `€${value.toLocaleString("en-GB")}`;

const one = (value: number) => Math.round(value * 10) / 10;

/** A smooth SVG path through the points (Catmull-Rom turned into cubic curves). */
export function curve(points: Point[]) {
  const [first] = points;
  if (!first) return "";
  let path = `M${first[0]} ${first[1]}`;
  for (let i = 0; i < points.length - 1; i++) {
    const b = points[i] as Point;
    const c = points[i + 1] as Point;
    const a = points[i - 1] ?? b;
    const d = points[i + 2] ?? c;
    const handles = [
      b[0] + (c[0] - a[0]) / 6,
      b[1] + (c[1] - a[1]) / 6,
      c[0] - (d[0] - b[0]) / 6,
      c[1] - (d[1] - b[1]) / 6,
    ].map(one);
    path += `C${handles.join(" ")} ${c[0]} ${c[1]}`;
  }
  return path;
}

/* ---------- passes ---------- */

export const DAYS = [1, 2, 3, 4, 5, 6, 7] as const;
export type Who = "adult" | "teen" | "child";
export type Party = Record<Who, number>;

/** Price of one pass, by number of days in a row (first entry is one day). */
export const PASS: Record<Who, number[]> = {
  adult: [46, 88, 128, 165, 200, 232, 260],
  teen: [37, 70, 102, 132, 160, 186, 208],
  child: [23, 44, 64, 82, 100, 116, 130],
};

export const passPrice = (who: Who, days: number) => PASS[who][days - 1] ?? 0;

/** With an adult and two or more under 18, the cheapest of the young ones skis free. */
export function quote(days: number, party: Party) {
  const full =
    party.adult * passPrice("adult", days) +
    party.teen * passPrice("teen", days) +
    party.child * passPrice("child", days);
  const family = party.adult > 0 && party.teen + party.child > 1;
  const free = family ? passPrice(party.child > 0 ? "child" : "teen", days) : 0;
  return { full, free, total: full - free };
}

/* ---------- hire ---------- */

export const LEVELS = [
  { id: "first", label: "First time", minus: 20 },
  { id: "blue", label: "Happy on blue", minus: 15 },
  { id: "red", label: "Red runs", minus: 10 },
  { id: "black", label: "Anything", minus: 5 },
] as const;
export type Level = (typeof LEVELS)[number]["id"];

/** A starting length in steps of 5 cm; the longest ski on the rack is 185. */
export function skiLength(height: number, level: Level) {
  const minus = LEVELS.find((item) => item.id === level)?.minus ?? 15;
  return Math.min(185, Math.round((height - minus) / 5) * 5);
}

/** Ski boots are sold by foot length in cm. The everyday size is only a guide. */
export const shoeSize = (foot: number) => Math.round((foot + 1.5) * 1.5);

/* ---------- ski school ---------- */

export const SCHOOL = [
  { name: "Mice", who: "4 and 5 years", price: 52, times: [[10, 12]] },
  {
    name: "Children",
    who: "6 to 12 years",
    price: 74,
    times: [
      [9.5, 12],
      [13, 15],
    ],
  },
  { name: "Teens", who: "13 to 17 years", price: 58, times: [[9.5, 12]] },
  { name: "Grown-ups", who: "First time welcome", price: 58, times: [[13, 15.5]] },
  {
    name: "Just you",
    who: "One hour, one or two people",
    price: 69,
    times: [
      [12, 13],
      [15, 16],
    ],
  },
];

export const clock = (hour: number) =>
  `${Math.floor(hour)}:${String(Math.round((hour % 1) * 60)).padStart(2, "0")}`;
