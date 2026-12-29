/** Everything the page knows: levels, questions, groups, holiday weeks and prices. Change it here only. */

export const PHONE = "01632 960436";
export const PHONE_LINK = "tel:+441632960436";
export const MAIL = "hello@bubblesfirst.example";

export type LevelId = 1 | 2 | 3 | 4 | 5 | 6;
export type Who = "child" | "me";
export type GroupLevel = LevelId | "A" | "B" | "C";

export type Level = { id: LevelId; name: string; does: string; child: string; me: string };

export const LEVELS: Level[] = [
  {
    id: 1,
    name: "Bubbles",
    does: "Face in, breathe out",
    child: "They move up once they can blow bubbles for five seconds with their face in.",
    me: "You move on once you can breathe out for five seconds with your face in.",
  },
  {
    id: 2,
    name: "Float",
    does: "On the back, ears in",
    child: "They move up once they can float on their back for ten seconds, nobody holding.",
    me: "You move on once you can float on your back for ten seconds, nobody holding.",
  },
  {
    id: 3,
    name: "Glide",
    does: "Push off, stay long",
    child: "They move up once they can glide five metres from the wall.",
    me: "You move on once you can glide five metres from the wall.",
  },
  {
    id: 4,
    name: "Kick",
    does: "With a float board",
    child: "They move up once they can kick ten metres with a float board.",
    me: "You move on once you can kick ten metres with a float board.",
  },
  {
    id: 5,
    name: "Front crawl",
    does: "Arms, legs and air",
    child: "They move up once they can swim 25 metres and breathe to the side.",
    me: "You move on once you can swim 25 metres and breathe to the side.",
  },
  {
    id: 6,
    name: "Deep water",
    does: "Tread water",
    child: "They finish once they can tread water for a minute, then swim 100 metres.",
    me: "You finish once you can tread water for a minute, then swim 100 metres.",
  },
];

export type Answer = { label: string; to: LevelId | "next" };
export type Question = { child: string; me: string; answers: Answer[] };

export const QUESTIONS: Question[] = [
  {
    child: "Can they put their face in and blow bubbles?",
    me: "Can you put your face in and breathe out?",
    answers: [
      { label: "Yes", to: "next" },
      { label: "Not yet", to: 1 },
    ],
  },
  {
    child: "Can they float on their back, nobody holding?",
    me: "Can you float on your back, nobody holding?",
    answers: [
      { label: "Yes", to: "next" },
      { label: "Not yet", to: 2 },
    ],
  },
  {
    child: "Can they push off the wall and glide, face down?",
    me: "Can you push off the wall and glide, face down?",
    answers: [
      { label: "Yes", to: "next" },
      { label: "Not yet", to: 3 },
    ],
  },
  {
    child: "How far do they get on their front?",
    me: "How far do you get on your front?",
    answers: [
      { label: "Only with a board", to: 4 },
      { label: "A few strokes", to: 5 },
      { label: "25 metres", to: 6 },
    ],
  },
];

export const DAYS = [
  { id: "mon", name: "Monday", short: "Mon", first: "11 January" },
  { id: "tue", name: "Tuesday", short: "Tue", first: "12 January" },
  { id: "wed", name: "Wednesday", short: "Wed", first: "13 January" },
  { id: "thu", name: "Thursday", short: "Thu", first: "14 January" },
  { id: "sat", name: "Saturday", short: "Sat", first: "16 January" },
] as const;
export type DayId = (typeof DAYS)[number]["id"];

export const LANES = ["Teaching pool, left", "Teaching pool, right", "Main pool"];

export type Group = {
  id: string;
  day: DayId;
  lane: number;
  /** Minutes after midnight. */
  start: number;
  length: number;
  level: GroupLevel;
  free: number;
};

/** One string per lane: time:level:free places. A, B and C are the adult groups. */
const WEEK: Record<DayId, string[]> = {
  mon: [
    "1600:1:0 1630:2:2 1700:1:3 1730:3:1 1800:2:0 1830:3:4",
    "1600:2:1 1630:1:0 1700:3:0 1730:2:3 1800:1:2",
    "1600:4:2 1630:5:0 1700:4:0 1730:6:3 1800:5:1 1830:6:2",
  ],
  tue: [
    "1600:1:2 1630:3:0 1700:2:1 1730:1:0 1800:3:2 1900:A:3",
    "1600:3:3 1630:2:0 1700:1:1 1730:2:2",
    "1600:5:2 1630:4:1 1700:6:0 1730:5:3 1800:4:0 1900:B:2 1945:C:4",
  ],
  wed: [
    "1600:2:0 1630:1:4 1700:3:2 1730:2:1 1800:1:0",
    "1600:1:1 1630:3:0 1700:2:0 1730:1:2 1800:3:3",
    "1600:4:0 1630:6:1 1700:5:2 1730:4:3 1800:6:0",
  ],
  thu: [
    "1600:3:1 1630:1:0 1700:2:4 1730:3:0 1800:1:3 1900:A:0",
    "1600:2:2 1630:3:2 1700:1:0 1730:2:0",
    "1600:6:2 1630:4:3 1700:5:0 1730:4:1 1800:5:2 1900:B:5 1945:C:1",
  ],
  sat: [
    "0900:1:0 0930:1:2 1000:2:0 1030:3:1 1100:2:3 1200:A:4",
    "0900:2:2 0930:3:0 1000:1:1 1030:2:0 1100:3:2",
    "0900:6:2 0930:5:0 1000:4:1 1030:5:2 1100:4:0 1130:6:1",
  ],
};

export const GROUPS: Group[] = DAYS.flatMap(({ id: day }) =>
  WEEK[day].flatMap((lane, laneIndex) =>
    lane.split(" ").map((entry) => {
      const [time, code, free] = entry.split(":");
      const adult = "ABC".includes(code);
      return {
        id: `${day}-${laneIndex}-${time}`,
        day,
        lane: laneIndex,
        start: Number(time.slice(0, 2)) * 60 + Number(time.slice(2)),
        length: adult ? 45 : 30,
        level: (adult ? code : Number(code)) as GroupLevel,
        free: Number(free),
      };
    }),
  ),
);

export const isAdult = (level: GroupLevel) => typeof level === "string";

export function levelName(level: GroupLevel) {
  if (level === "A") return "Adult beginners";
  if (level === "B") return "Adult improvers";
  if (level === "C") return "Adult lengths";
  return LEVELS[level - 1].name;
}

/** Which timetable entry fits an answer: adults share a group across levels. */
export function groupLevel(who: Who, level: LevelId): GroupLevel {
  if (who === "child") return level;
  if (level <= 2) return "A";
  return level <= 5 ? "B" : "C";
}

const dayIndex = (id: DayId) => DAYS.findIndex((d) => d.id === id);

/** The next three groups with a place, in the order of the week. */
export const freeGroups = (level: GroupLevel) =>
  GROUPS.filter((g) => g.level === level && g.free > 0)
    .sort((a, b) => dayIndex(a.day) - dayIndex(b.day) || a.start - b.start)
    .slice(0, 3);

export const clock = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

export const dayOf = (id: DayId) => DAYS.find((d) => d.id === id) ?? DAYS[0];

export const places = (free: number) =>
  free === 0 ? "Full" : `${free} ${free === 1 ? "place" : "places"}`;

export const PRICES = [
  { id: "child", name: "Children, in a group", detail: "30 minutes, six at most", ten: 95 },
  { id: "adult", name: "Adults, in a group", detail: "45 minutes, eight at most", ten: 120 },
  { id: "two", name: "Two together", detail: "30 minutes, price for each", ten: 160 },
  { id: "one", name: "One to one", detail: "30 minutes, any level", ten: 260 },
];

export const WEEK_PRICE = 50;
export const WEEKS = [
  {
    id: "week-feb",
    name: "February half term",
    month: "February",
    days: [15, 16, 17, 18, 19],
    time: "9:30 to 10:00",
    levels: "Levels 1 to 3",
    free: 4,
  },
  {
    id: "week-apr",
    name: "Easter holidays",
    month: "April",
    days: [5, 6, 7, 8, 9],
    time: "9:30 to 10:00",
    levels: "Levels 1 to 4",
    free: 7,
  },
  {
    id: "week-jul",
    name: "First week of summer",
    month: "July",
    days: [26, 27, 28, 29, 30],
    time: "10:00 to 10:30",
    levels: "Levels 3 to 6",
    free: 12,
  },
];
export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];

export const pounds = (n: number) => `£${Number.isInteger(n) ? n : n.toFixed(2)}`;
