/** The week, the room and the prices of the studio: everything the page adds up comes from here. */

export const LEVELS = ["Basics", "Steady", "Strong", "Prenatal"] as const;
export type Level = (typeof LEVELS)[number];

export const TEACHERS = ["Sunniva", "Beatriz", "Jiho", "Anouk"] as const;
export type Teacher = (typeof TEACHERS)[number];

export const HOURS = [7, 8, 9, 10, 12, 17, 18, 19] as const;

/** Monday 11 to Sunday 17 January 2027. */
export const DAYS = [
  { name: "Monday", date: 11 },
  { name: "Tuesday", date: 12 },
  { name: "Wednesday", date: 13 },
  { name: "Thursday", date: 14 },
  { name: "Friday", date: 15 },
  { name: "Saturday", date: 16 },
  { name: "Sunday", date: 17 },
];

export type Hour = {
  id: string;
  day: number;
  hour: number;
  level: Level;
  teacher: Teacher;
  /** Reformers already booked, 1 to 8. */
  taken: number[];
  waiting: number;
};

type Row = [hour: number, level: Level, teacher: Teacher, taken: string, waiting?: number];

const FULL = "12345678";

const WEEK: Row[][] = [
  [
    [7, "Steady", "Jiho", "12567"],
    [9, "Basics", "Beatriz", "156"],
    [10, "Prenatal", "Anouk", "1258"],
    [12, "Steady", "Jiho", "25"],
    [17, "Basics", "Sunniva", "12356"],
    [18, "Strong", "Sunniva", FULL, 2],
    [19, "Steady", "Beatriz", "123567"],
  ],
  [
    [7, "Strong", "Sunniva", "1256"],
    [8, "Steady", "Sunniva", "123568"],
    [10, "Basics", "Anouk", "15"],
    [12, "Basics", "Beatriz", "1357"],
    [18, "Steady", "Jiho", FULL, 3],
    [19, "Strong", "Jiho", "1234567"],
  ],
  [
    [8, "Steady", "Beatriz", "157"],
    [9, "Basics", "Beatriz", "12568"],
    [10, "Prenatal", "Anouk", "126"],
    [17, "Steady", "Anouk", "1235678"],
    [18, "Basics", "Jiho", "1256"],
    [19, "Strong", "Sunniva", "123568"],
  ],
  [
    [7, "Steady", "Jiho", "1256"],
    [9, "Basics", "Anouk", "5"],
    [12, "Strong", "Sunniva", "126"],
    [17, "Prenatal", "Anouk", "12567"],
    [18, "Steady", "Beatriz", FULL, 1],
    [19, "Basics", "Beatriz", "123567"],
  ],
  [
    [7, "Strong", "Sunniva", "256"],
    [8, "Basics", "Jiho", "12"],
    [9, "Steady", "Jiho", "15678"],
    [12, "Steady", "Anouk", "1567"],
    [17, "Basics", "Beatriz", "15"],
  ],
  [
    [8, "Strong", "Sunniva", "123567"],
    [9, "Steady", "Sunniva", FULL, 4],
    [10, "Basics", "Jiho", "1234568"],
    [12, "Basics", "Jiho", "1256"],
  ],
  [
    [9, "Steady", "Beatriz", "1235678"],
    [10, "Basics", "Beatriz", "12567"],
  ],
];

export const CLASSES: Hour[] = WEEK.flatMap((rows, day) =>
  rows.map(([hour, level, teacher, taken, waiting = 0]) => ({
    id: `${day}-${hour}`,
    day,
    hour,
    level,
    teacher,
    taken: [...taken].map(Number),
    waiting,
  })),
);

/** The class that is open when the page loads: a Basics hour with four places. */
export const FIRST_OPEN = "2-18";

export const clock = (hour: number) => `${String(hour).padStart(2, "0")}:00`;

export const LEVEL_NOTES: Record<Level, string> = {
  Basics: "For your first ten classes, or any day you want it slow.",
  Steady: "You know the springs. We move without long stops.",
  Strong: "Planks, long levers, few breaks. Come after twenty classes or so.",
  Prenatal: "Made for pregnancy. Ask your midwife or doctor first.",
};

export const MACHINES = [
  "Under the window, in the corner.",
  "Second from the window.",
  "Beside the teacher, good if you like to be corrected.",
  "Next to the door, easy to slip out.",
  "Under the window, morning sun.",
  "Second from the window.",
  "Beside the teacher, good if you like to be corrected.",
  "The long frame, best if you are over 185 cm.",
];

export type PackId = "first" | "single" | "five" | "ten";

export const PACKS: {
  id: PackId;
  name: string;
  classes: number;
  price: number;
  valid: string;
}[] = [
  { id: "first", name: "First class", classes: 1, price: 12, valid: "Once, in a Basics hour" },
  { id: "single", name: "Single class", classes: 1, price: 24, valid: "The hour you book" },
  { id: "five", name: "Five credits", classes: 5, price: 105, valid: "Three months" },
  { id: "ten", name: "Ten credits", classes: 10, price: 190, valid: "Six months" },
];

export type Rule = { title: string; gap: number; text: string };

/** What happens when a place opens this many hours before the class. */
export function waitingRule(hours: number): Rule {
  if (hours > 12)
    return {
      title: "One at a time, an hour each",
      gap: 60,
      text: "We text the first in line and hold the place for an hour. No answer, and it goes to the next.",
    };
  if (hours > 2)
    return {
      title: "One at a time, quicker",
      gap: 15,
      text: "Same order, but each person has a quarter of an hour to answer.",
    };
  return {
    title: "Everyone at once",
    gap: 0,
    text: "We text the whole list together. The first yes gets the reformer.",
  };
}
