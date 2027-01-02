export const topics = [
  {
    id: "calls",
    name: "Calls",
    text: "The phone rings where somebody is free. If nobody is, the caller can leave a message.",
  },
  {
    id: "hours",
    name: "Hours",
    text: "Say when you open, day by day. Outside those hours, callers hear when to try again.",
  },
  {
    id: "team",
    name: "Team",
    text: "See who is free before you pass a call on. One press and the caller is there.",
  },
  {
    id: "notes",
    name: "Notes",
    text: "Each call leaves a short note, if the caller agrees. The exact words stay with it.",
  },
] as const;

export type TopicId = (typeof topics)[number]["id"];

export const caller = {
  name: "Nora Whitlock",
  first: "Nora",
  initials: "NW",
  phone: "01632 960582",
};

export type Person = {
  id: string;
  first: string;
  name: string;
  initials: string;
  /** What they are doing when they cannot answer: short, and in full. */
  away: string;
  awayLong: string;
};

/** In the order in which the phones ring. */
export const people: Person[] = [
  {
    id: "yusuf",
    first: "Yusuf",
    name: "Yusuf Demir",
    initials: "YD",
    away: "Driving",
    awayLong: "Driving to a customer",
  },
  {
    id: "bea",
    first: "Bea",
    name: "Bea Fontaine",
    initials: "BF",
    away: "In a call",
    awayLong: "In another call",
  },
  {
    id: "greta",
    first: "Greta",
    name: "Greta Lindqvist",
    initials: "GL",
    away: "Meeting",
    awayLong: "In a meeting",
  },
  {
    id: "malik",
    first: "Malik",
    name: "Malik Haddad",
    initials: "MH",
    away: "On a break",
    awayLong: "Out on a break",
  },
];

export const startBusy = ["yusuf", "bea"];

/** The first person who is free, or -1. */
export const firstFree = (busy: string[]) => people.findIndex((p) => !busy.includes(p.id));

/* Opening hours, in minutes after midnight. */
export const DAY_START = 6 * 60;
export const DAY_END = 22 * 60;
export const SHORTEST = 4 * 60;

export type Day = {
  id: string;
  name: string;
  open: boolean;
  from: number;
  to: number;
};

export const startWeek: Day[] = [
  { id: "Mon", name: "Monday", open: true, from: 480, to: 1020 },
  { id: "Tue", name: "Tuesday", open: true, from: 480, to: 1020 },
  { id: "Wed", name: "Wednesday", open: true, from: 600, to: 1170 },
  { id: "Thu", name: "Thursday", open: true, from: 480, to: 1020 },
  { id: "Fri", name: "Friday", open: true, from: 480, to: 930 },
  { id: "Sat", name: "Saturday", open: true, from: 540, to: 780 },
  { id: "Sun", name: "Sunday", open: false, from: 600, to: 840 },
];

export type CallTime = { day: number; at: number };
export const startCall: CallTime = { day: 4, at: 1090 };

export const clock = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;

export const isOpen = (week: Day[], call: CallTime) => {
  const d = week[call.day];
  return d.open && call.at >= d.from && call.at < d.to;
};

/** When the caller can try again, in words. */
export function nextOpening(week: Day[], call: CallTime) {
  for (let i = 0; i <= 7; i++) {
    const d = week[(call.day + i) % 7];
    if (!d.open || (i === 0 && call.at >= d.from)) continue;
    const when = i === 0 ? "today" : i === 1 ? "tomorrow" : `on ${d.name}`;
    return `${when} at ${clock(d.from)}`;
  }
  return null;
}

/* The note. Times in seconds of a call of 2 min 14 s. */
export const CALL_LENGTH = 134;

export const noteLines = [
  {
    id: "window",
    text: "The kitchen window sticks",
    said: "We painted in spring, and now the kitchen one only opens if I lean on it.",
    from: 12,
    to: 31,
  },
  {
    id: "thursday",
    text: "Home on Thursday after 15:00",
    said: "Thursday is good, but I am not back before three.",
    from: 50,
    to: 66,
  },
  {
    id: "handle",
    text: "Bring a white handle",
    said: "Oh, and the handle is loose. It is a plain white one.",
    from: 92,
    to: 112,
  },
];
