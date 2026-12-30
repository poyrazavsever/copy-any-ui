export type Color = "coral" | "sky" | "cream";
export type Step = { name: string; done: boolean };
export type Task = {
  id: string;
  day: number;
  name: string;
  /** Leave empty for any time of the day. */
  time?: string;
  color: Color;
  note: string;
  steps: Step[];
  done: boolean;
};

/** Weekday of the first day, Monday is 0. */
export const MONTH = { name: "October", year: 2027, days: 31, starts: 4 };
export const TODAY = 12;
/** The note that is open when you start on the note page. */
export const OPEN_NOTE = "t3";

const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const weekday = (day: number) => WEEKDAYS[(day - 1 + MONTH.starts) % 7] ?? "";

const task = (id: string, day: number, name: string, color: Color, more?: Partial<Task>): Task => ({
  id,
  day,
  name,
  color,
  note: "",
  steps: [],
  done: false,
  ...more,
});

export const TASKS: Task[] = [
  task("a1", 1, "Pay the studio rent", "coral", { done: true }),
  task("a2", 4, "Order new clay", "sky", { done: true }),
  task("a3", 5, "Fire the kiln", "coral", { done: true }),
  task("a4", 5, "Answer the gallery", "cream", { done: true }),
  task("a5", 7, "Photograph the vases", "sky", { done: true }),
  task("a6", 9, "Clean the wheel", "coral", { done: true }),
  task("t1", 12, "Glaze the big bowls", "coral", { time: "9:00" }),
  task("t2", 12, "Call the kiln repair", "sky", {
    time: "11:30",
    note: "The top shelf stays cold. Ask what a new element costs before they come out.",
  }),
  task("t3", 12, "Pack the market boxes", "cream", {
    time: "14:00",
    note: "Small cups go on top this time. Two of them broke under the plates in spring.",
    steps: [
      { name: "Wrap 24 cups", done: true },
      { name: "Fold the price cards", done: true },
      { name: "Charge the card reader", done: false },
    ],
  }),
  task("t4", 12, "Collect the van keys", "coral", { time: "16:00" }),
  task("t5", 12, "Reply to Oda", "sky", { note: "She wants eight plates for December." }),
  task("b1", 13, "Load the van", "coral", { time: "7:30" }),
  task("b2", 13, "Set up the stall", "sky", { time: "9:00" }),
  task("b3", 13, "Count the takings", "cream"),
  task("b4", 14, "Unpack what is left", "cream"),
  task("b5", 15, "Teach the evening class", "sky", { time: "18:00" }),
  task("b6", 18, "Mix a new white glaze", "coral"),
  task("b7", 20, "Meet the gallery", "sky", { time: "13:00" }),
  task("b8", 20, "Choose six pieces", "cream"),
  task("b9", 22, "Teach the evening class", "sky", { time: "18:00" }),
  task("c1", 26, "Fire the kiln", "coral"),
  task("c2", 29, "Teach the evening class", "sky", { time: "18:00" }),
];
