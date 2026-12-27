export type InstrumentId = "piano" | "violin" | "guitar" | "clarinet" | "trumpet" | "drums";

export type Instrument = {
  id: InstrumentId;
  name: string;
  /** Youngest age we teach it to. */
  from: number;
  /** Hire in pounds a month. */
  hire: number;
  hireWhat: string;
};

export const instruments: Instrument[] = [
  { id: "piano", name: "Piano", from: 5, hire: 24, hireWhat: "a digital one, full weight keys" },
  { id: "guitar", name: "Guitar", from: 7, hire: 9, hireWhat: "with a bag" },
  { id: "violin", name: "Violin", from: 5, hire: 12, hireWhat: "swap sizes any time" },
  { id: "clarinet", name: "Clarinet", from: 8, hire: 15, hireWhat: "first reeds included" },
  { id: "trumpet", name: "Trumpet", from: 8, hire: 15, hireWhat: "with a practice mute" },
  { id: "drums", name: "Drums", from: 7, hire: 6, hireWhat: "a pad and sticks" },
];
export const byId = (id: InstrumentId) => instruments.find((i) => i.id === id) ?? instruments[0];

/** Violins and guitars are made in sizes. How big, compared with a full one, and what to ask for. */
export function sizeFor(id: InstrumentId, age: number): { scale: number; label: string } | null {
  if (id === "violin") {
    if (age <= 5) return { scale: 0.74, label: "Eighth size" };
    if (age <= 7) return { scale: 0.81, label: "Quarter size" };
    if (age <= 9) return { scale: 0.88, label: "Half size" };
    if (age <= 11) return { scale: 0.94, label: "Three-quarter size" };
    return { scale: 1, label: "Full size" };
  }
  if (id === "guitar") {
    if (age <= 8) return { scale: 0.85, label: "Half size" };
    if (age <= 11) return { scale: 0.92, label: "Three-quarter size" };
    return { scale: 1, label: "Full size" };
  }
  return null;
}

export type TeacherId = "NA" | "TO" | "IV" | "BL" | "RP" | "KM";
export type Teacher = {
  id: TeacherId;
  name: string;
  teaches: InstrumentId;
  /** The key they sit on in the teachers section. */
  key: number;
  about: string;
};

export const teachers: Teacher[] = [
  {
    id: "NA",
    name: "Nadia Ashworth",
    teaches: "piano",
    key: 60,
    about: "Starts everyone on the black keys, because nothing you play there sounds wrong.",
  },
  {
    id: "TO",
    name: "Tobi Okonjo",
    teaches: "guitar",
    key: 62,
    about: "Three chords by the second lesson, then every song you bring in for a month.",
  },
  {
    id: "IV",
    name: "Ines Varga",
    teaches: "violin",
    key: 64,
    about: "Promises parents that the squeaking stops by Christmas. Is usually right.",
  },
  {
    id: "BL",
    name: "Bo Lindahl",
    teaches: "drums",
    key: 65,
    about: "You count out loud until you no longer have to. Ear plugs are by the door.",
  },
  {
    id: "RP",
    name: "Ruth Penhale",
    teaches: "clarinet",
    key: 67,
    about: "Spends the whole first lesson on breathing, and the second one on laughing.",
  },
  {
    id: "KM",
    name: "Kit Moreau",
    teaches: "trumpet",
    key: 69,
    about: "Long notes first. Neighbours are written to in person, with biscuits.",
  },
];
export const teacher = (id: TeacherId) => teachers.find((t) => t.id === id) ?? teachers[0];
export const teacherOf = (id: InstrumentId) =>
  teachers.find((t) => t.teaches === id) ?? teachers[0];

/* Trial week, 8 to 13 March 2027. One character for every half hour from 14:00:
   "o" is a free trial lesson, "x" is taken, "." is a break. */
export type DayId = "mon" | "tue" | "wed" | "thu" | "fri" | "sat";
export const FIRST_HALF_HOUR = 28;
export const ROWS = 10;
export const days: {
  id: DayId;
  name: string;
  date: number;
  lanes: { who: TeacherId; plan: string }[];
}[] = [
  {
    id: "mon",
    name: "Monday",
    date: 8,
    lanes: [
      { who: "NA", plan: ".oxx.oxxo." },
      { who: "TO", plan: "..xoxx.oxo" },
      { who: "KM", plan: "o.xxo.xox." },
    ],
  },
  {
    id: "tue",
    name: "Tuesday",
    date: 9,
    lanes: [
      { who: "NA", plan: "xo.xxox.ox" },
      { who: "IV", plan: ".xox.oxxo." },
    ],
  },
  {
    id: "wed",
    name: "Wednesday",
    date: 10,
    lanes: [
      { who: "TO", plan: "ox.oxx.xox" },
      { who: "IV", plan: "..oxxo.xxo" },
      { who: "RP", plan: "xoxx.oxo.." },
    ],
  },
  {
    id: "thu",
    name: "Thursday",
    date: 11,
    lanes: [
      { who: "NA", plan: "..xxo.xoxx" },
      { who: "BL", plan: ".oxoxx.xox" },
      { who: "RP", plan: "o.xoxx.xo." },
    ],
  },
  {
    id: "fri",
    name: "Friday",
    date: 12,
    lanes: [
      { who: "TO", plan: "xoxx.oxxo." },
      { who: "BL", plan: "..oxxo.oxx" },
      { who: "KM", plan: ".xxoxo.xxo" },
    ],
  },
  {
    id: "sat",
    name: "Saturday",
    date: 13,
    lanes: [
      { who: "IV", plan: "oxxo.xo..." },
      { who: "BL", plan: "xo.xxo...." },
      { who: "KM", plan: ".oxx.xo..." },
    ],
  },
];

export const clock = (halfHours: number) =>
  `${Math.floor(halfHours / 2)}:${halfHours % 2 ? "30" : "00"}`;

export type Slot = { day: DayId; who: TeacherId; row: number };
export const slotId = (x: Slot) => `${x.day}-${x.who}-${x.row}`;
export const slotWords = (x: Slot) => {
  const d = days.find((y) => y.id === x.day) ?? days[0];
  return { day: `${d.name} ${d.date} March`, time: clock(FIRST_HALF_HOUR + x.row) };
};
/** The first free lesson for an instrument, or of the week. */
export function firstFree(id?: InstrumentId): Slot {
  for (const d of days)
    for (const l of d.lanes)
      if (!id || teacher(l.who).teaches === id) {
        const row = l.plan.indexOf("o");
        if (row >= 0) return { day: d.id, who: l.who, row };
      }
  return { day: "mon", who: "NA", row: 1 };
}

/* Prices, in pence so that nothing rounds twice. */
export const lengths = [
  { minutes: 30, pence: 2400, fits: "Under tens" },
  { minutes: 45, pence: 3400, fits: "Most people" },
  { minutes: 60, pence: 4400, fits: "For long pieces" },
];
export const TERM = 12;
export const YEAR = 36;
export const discount = (lessons: number) => (lessons >= YEAR ? 15 : lessons >= TERM ? 10 : 0);
export function cost(minutes: number, lessons: number) {
  const one = lengths.find((l) => l.minutes === minutes) ?? lengths[0];
  const full = one.pence * lessons;
  const total = Math.round((full * (100 - discount(lessons))) / 100);
  return { full, total, saved: full - total, each: total / lessons };
}
export const pounds = (pence: number) =>
  `£${(pence / 100).toLocaleString("en-GB", { minimumFractionDigits: pence % 100 ? 2 : 0 })}`;
