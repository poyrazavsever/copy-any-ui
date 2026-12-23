export const KINDS = [
  {
    id: "yoga",
    title: "morning mats",
    photo: "blocks",
    alt: "Two cork blocks leaning on each other on a ribbed yoga mat",
  },
  {
    id: "sound",
    title: "sound baths",
    photo: "sound",
    alt: "A bronze singing bowl with a wooden mallet on crumpled linen",
  },
  {
    id: "still",
    title: "still hours",
    photo: "incense",
    alt: "An incense cone smoking in a bar of late sun",
  },
] as const;

export type Kind = (typeof KINDS)[number]["id"];

export type Session = {
  id: string;
  time: string;
  name: string;
  kind: Kind;
  mins: number;
  left: number;
};

const s = (id: string, time: string, name: string, kind: Kind, mins: number, left: number) => ({
  id,
  time,
  name,
  kind,
  mins,
  left,
});

export const WEEK: { day: string; short: string; sessions: Session[] }[] = [
  {
    day: "Monday",
    short: "Mon",
    sessions: [
      s("m1", "07:10", "Slow start", "yoga", 50, 5),
      s("m2", "12:30", "Lunch stretch", "yoga", 35, 8),
      s("m3", "20:15", "Lights low", "still", 40, 3),
    ],
  },
  {
    day: "Tuesday",
    short: "Tue",
    sessions: [
      s("t1", "07:10", "Hips and hamstrings", "yoga", 50, 4),
      s("t2", "18:00", "First-timers", "yoga", 60, 9),
      s("t3", "19:30", "Seven bowls", "sound", 60, 2),
    ],
  },
  {
    day: "Wednesday",
    short: "Wed",
    sessions: [
      s("w1", "06:40", "Before the ferry", "yoga", 40, 6),
      s("w2", "13:00", "Sit for twenty", "still", 20, 11),
      s("w3", "18:30", "Long holds", "yoga", 75, 4),
    ],
  },
  {
    day: "Thursday",
    short: "Thu",
    sessions: [
      s("h1", "07:10", "Slow start", "yoga", 50, 7),
      s("h2", "18:00", "Backs that sit all day", "yoga", 60, 3),
      s("h3", "20:00", "Gong and wool", "sound", 60, 5),
    ],
  },
  {
    day: "Friday",
    short: "Fri",
    sessions: [
      s("f1", "07:10", "Slow start", "yoga", 50, 2),
      s("f2", "17:45", "Close the laptop", "still", 45, 8),
    ],
  },
  {
    day: "Saturday",
    short: "Sat",
    sessions: [
      s("a1", "09:00", "Two unhurried hours", "yoga", 120, 4),
      s("a2", "11:30", "First-timers", "yoga", 60, 10),
      s("a3", "17:00", "Seven bowls", "sound", 60, 1),
    ],
  },
  {
    day: "Sunday",
    short: "Sun",
    sessions: [
      s("u1", "09:30", "Tea, then mats", "yoga", 75, 6),
      s("u2", "18:30", "Sunday, put away", "still", 45, 7),
    ],
  },
];

export const PLANS = [
  { id: "drop", name: "drop-in class", price: "£14", note: "per session" },
  { id: "ten", name: "10-class pack", price: "£115", note: "valid for 4 months" },
  { id: "month", name: "monthly unlimited", price: "£92", note: "per month" },
] as const;
