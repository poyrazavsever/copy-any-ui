export type PersonId = "solveig" | "bashir";
export type Place = "new" | PersonId | "answered" | "tomorrow";

export type Letter = {
  id: string;
  from: string;
  subject: string;
  text: string;
  reply: string;
  /** how long an answer takes */
  minutes: number;
};

/** One entry per letter. The order is the order inside a column. */
export type Sorted = { id: string; place: Place }[];

export const people: { id: PersonId; name: string }[] = [
  { id: "solveig", name: "Solveig" },
  { id: "bashir", name: "Bashir" },
];

export const letters: Letter[] = [
  {
    id: "school",
    from: "Farouk Benali",
    subject: "A price for six school bikes",
    text: "We need six bikes for the cycling lessons in spring. Could you send us a price by Friday?",
    reply: "Hello Farouk, happy to help. You will have our price tomorrow.",
    minutes: 20,
  },
  {
    id: "collect",
    from: "Oda Lindqvist",
    subject: "Can I collect the blue bike today?",
    text: "I finish work at five. Is somebody still in the shop at half past?",
    reply: "Hello Oda, yes, we are here until six. It is ready for you.",
    minutes: 5,
  },
  {
    id: "brakes",
    from: "Gwil Prosser",
    subject: "My brakes squeal again",
    text: "It started in the rain on Monday. Can I bring it in without booking?",
    reply: "Hello Gwil, come by any morning before eleven. We will take a look.",
    minutes: 10,
  },
  {
    id: "seats",
    from: "Anouk Verhaege",
    subject: "Two child seats for Saturday",
    text: "We are hiring two bikes on Saturday. Do you have a child seat for each?",
    reply: "Hello Anouk, we do. Both seats will be fitted when you arrive.",
    minutes: 10,
  },
  {
    id: "invoice",
    from: "Jomo Wairimu",
    subject: "Our old address is on the invoice",
    text: "We moved in October. Could you send the invoice again with the new address?",
    reply: "Hello Jomo, sorry about that. A corrected invoice is on its way.",
    minutes: 5,
  },
  {
    id: "cargo",
    from: "Mei Castellanos",
    subject: "Is the cargo bike free in May?",
    text: "I am moving house on the second weekend and would like it for both days.",
    reply: "Hello Mei, it is free. Shall we keep it for you?",
    minutes: 25,
  },
];

export const start: Sorted = [
  { id: "school", place: "new" },
  { id: "collect", place: "new" },
  { id: "brakes", place: "new" },
  { id: "seats", place: "solveig" },
  { id: "invoice", place: "solveig" },
  { id: "cargo", place: "bashir" },
];

export const allMinutes = letters.reduce((sum, l) => sum + l.minutes, 0);

export function lettersIn(sorted: Sorted, place: Place) {
  return sorted
    .filter((s) => s.place === place)
    .flatMap((s) => letters.find((l) => l.id === s.id) ?? []);
}

export function minutesIn(sorted: Sorted, place: Place) {
  return lettersIn(sorted, place).reduce((sum, l) => sum + l.minutes, 0);
}

/** People work side by side; a letter nobody took is counted on top of the longer pile. */
export function dayOf(sorted: Sorted) {
  const shared = Math.max(...people.map((p) => minutesIn(sorted, p.id)));
  const waiting = minutesIn(sorted, "new");
  return { shared, waiting, total: shared + waiting };
}

/** The shop starts on its post at nine. */
export function clock(minutes: number) {
  return `${9 + Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
}
