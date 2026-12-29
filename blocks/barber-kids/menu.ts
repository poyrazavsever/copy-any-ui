export type ChairId = "car" | "boat" | "rocket";
export type CutId = "crop" | "mop" | "bob" | "cloud" | "plaits";

export const CHAIRS: { id: ChairId; name: string }[] = [
  { id: "car", name: "The car" },
  { id: "boat", name: "The boat" },
  { id: "rocket", name: "The rocket" },
];

export const CUTS: { id: CutId; name: string; note: string }[] = [
  { id: "crop", name: "The crop", note: "Short back, soft on top" },
  { id: "mop", name: "The mop", note: "Long, but out of the eyes" },
  { id: "bob", name: "The bob", note: "One straight line" },
  { id: "cloud", name: "The cloud", note: "Curls, shaped with care" },
  { id: "plaits", name: "The plaits", note: "Ends trimmed, then braided" },
];

/** Pounds. The first child pays PRICE, brothers and sisters SIBLING, a first haircut adds FIRST. */
export const PRICE = 17;
export const SIBLING = 14;
export const FIRST = 4;

export const priceOf = (index: number, first: boolean) =>
  (index === 0 ? PRICE : SIBLING) + (first ? FIRST : 0);

export const TIMES = ["9:00", "9:40", "11:00", "14:00", "15:20", "16:40"];
const ALL: ChairId[] = ["car", "boat", "rocket"];

/** Chairs that are already taken, by day, in the order of TIMES. */
export const TAKEN: Record<string, ChairId[][]> = {
  Tuesday: [[], [], ["car"], [], ["boat", "rocket"], ["car"]],
  Wednesday: [["boat"], [], [], ["rocket"], ALL, ["car", "boat"]],
  Thursday: [[], ["rocket"], [], [], ["car"], ["boat"]],
  Friday: [[], [], ["boat"], ["car"], ALL, ["rocket"]],
  Saturday: [ALL, ["car"], ["boat"], [], ["rocket"], []],
  Sunday: [["rocket"], [], ["car", "rocket"], ["boat"], [], ALL],
};

export const isQuiet = (day: string, time: string) =>
  (day === "Wednesday" || day === "Sunday") && time.startsWith("9:");
