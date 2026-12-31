export type Shape = "tablet" | "capsule" | "drops";
export type Time = "morning" | "noon" | "evening";

export type Medicine = {
  id: string;
  name: string;
  shape: Shape;
  color: string;
  /** What the pack or the doctor says, word for word. The app never works out a dose. */
  amount: string;
  times: Time[];
  /** 0 is Monday, 6 is Sunday. */
  days: number[];
  /** Doses left, and how many a full pack holds. */
  left: number;
  pack: number;
  /** The six days before today, oldest first: was everything taken? */
  week: boolean[];
};

/** The day the sample shows. Replace with the real one. */
export const TODAY = { weekday: 4, date: 15, month: 4, year: 2026 };

export const TIMES: { id: Time; name: string; clock: string }[] = [
  { id: "morning", name: "Morning", clock: "8:00" },
  { id: "noon", name: "Noon", clock: "12:30" },
  { id: "evening", name: "Evening", clock: "20:00" },
];

export const SHAPES: { id: Shape; name: string; amount: string }[] = [
  { id: "tablet", name: "Tablet", amount: "1 tablet" },
  { id: "capsule", name: "Capsule", amount: "1 capsule" },
  { id: "drops", name: "Drops", amount: "Drops" },
];

export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6];

export const MEDICINES: Medicine[] = [
  {
    id: "solvane",
    name: "Solvane",
    shape: "tablet",
    color: "#D43822",
    amount: "1 tablet",
    times: ["morning"],
    days: EVERY_DAY,
    left: 9,
    pack: 28,
    week: [true, true, false, true, true, true],
  },
  {
    id: "ocudew",
    name: "Ocudew",
    shape: "drops",
    color: "#2B74C9",
    amount: "1 drop, both eyes",
    times: ["morning", "evening"],
    days: EVERY_DAY,
    left: 38,
    pack: 60,
    week: [true, true, true, true, true, true],
  },
  {
    id: "tiralin",
    name: "Tiralin",
    shape: "capsule",
    color: "#F2B632",
    amount: "1 capsule, with food",
    times: ["noon"],
    days: EVERY_DAY,
    left: 17,
    pack: 21,
    week: [true, true, true, false, true, true],
  },
];

/** Doses already taken today, as "medicine:time". */
export const TAKEN = ["solvane:morning"];

export type Draft = Pick<Medicine, "name" | "shape" | "color" | "days" | "times">;

export const EMPTY: Draft = {
  name: "",
  shape: "tablet",
  color: "#D43822",
  days: EVERY_DAY,
  times: ["morning"],
};

/** Shown when the page is opened directly. */
export const SAMPLE: Draft = {
  name: "Marenol",
  shape: "capsule",
  color: "#2E8B67",
  days: [0, 2, 4],
  times: ["evening"],
};

export const doseId = (medicine: Medicine, time: Time) => `${medicine.id}:${time}`;

/** The last day the pack covers, walking from today through the days it is taken. */
export function lastsUntil(medicine: Medicine, taken: string[]) {
  let left = medicine.left;
  let last = 0;
  for (let ahead = 0; ahead < 366; ahead++) {
    if (!medicine.days.includes((TODAY.weekday + ahead) % 7)) continue;
    const open =
      ahead > 0
        ? medicine.times.length
        : medicine.times.filter((time) => !taken.includes(doseId(medicine, time))).length;
    if (left < open) break;
    left -= open;
    last = ahead;
  }
  const day = new Date(Date.UTC(TODAY.year, TODAY.month, TODAY.date + last));
  return `${DAYS[(TODAY.weekday + last) % 7]} ${day.getUTCDate()} ${MONTHS[day.getUTCMonth()]}`;
}
