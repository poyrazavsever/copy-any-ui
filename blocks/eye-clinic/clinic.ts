/** Everything the page knows about the practice: visits, people, free times and reasons to come. */

export type VisitId = "test" | "child" | "lenses" | "surgery" | "fitting";
export type PersonId = "solveig" | "bashir" | "yewande" | "anselm";

export interface Visit {
  id: VisitId;
  name: string;
  /** How the visit reads in the middle of a sentence. */
  spoken: string;
  minutes: number;
  /** In pounds. Zero means there is nothing to pay. */
  price: number;
}

export const VISITS: Visit[] = [
  { id: "test", name: "Full eye test", spoken: "A full eye test", minutes: 40, price: 42 },
  { id: "child", name: "Child’s eye test", spoken: "A child’s eye test", minutes: 30, price: 0 },
  {
    id: "lenses",
    name: "Contact lens fitting",
    spoken: "A contact lens fitting",
    minutes: 45,
    price: 58,
  },
  {
    id: "surgery",
    name: "Advice about surgery",
    spoken: "Advice about surgery",
    minutes: 30,
    price: 36,
  },
  {
    id: "fitting",
    name: "Glasses adjusted or mended",
    spoken: "Glasses adjusted or mended",
    minutes: 15,
    price: 0,
  },
];

export const visitOf = (id: VisitId) => VISITS.find((visit) => visit.id === id) ?? VISITS[0];
export const priceOf = (pounds: number) => (pounds === 0 ? "Free" : `£${pounds}`);

export const DAYS = [
  { id: 10, short: "Mon", long: "Monday" },
  { id: 11, short: "Tue", long: "Tuesday" },
  { id: 12, short: "Wed", long: "Wednesday" },
  { id: 13, short: "Thu", long: "Thursday" },
  { id: 14, short: "Fri", long: "Friday" },
  { id: 15, short: "Sat", long: "Saturday" },
];

export interface Person {
  id: PersonId;
  name: string;
  role: string;
  note: string;
  does: VisitId[];
  /** Free times in the week of 10 May, by day of the month. */
  free: Record<number, string[]>;
}

export const PEOPLE: Person[] = [
  {
    id: "solveig",
    name: "Solveig Tveit",
    role: "Optometrist",
    note: "Tests your eyes and talks surgery through with you, including when the answer is no.",
    does: ["test", "surgery"],
    free: {
      10: ["9.40", "11.20", "14.00"],
      11: ["10.20", "15.20"],
      13: ["9.00", "13.20", "16.00"],
    },
  },
  {
    id: "bashir",
    name: "Bashir Latif",
    role: "Optometrist, children’s sight",
    note: "Has tested three-year-olds who would only answer to a toy rabbit.",
    does: ["test", "child"],
    free: {
      12: ["9.00", "11.40", "15.40"],
      14: ["10.20", "14.40"],
      15: ["9.00", "10.20", "11.40"],
    },
  },
  {
    id: "yewande",
    name: "Yewande Salako",
    role: "Contact lens optician",
    note: "Stays with you until you can put a lens in, and take it out, on your own.",
    does: ["lenses"],
    free: { 11: ["9.30", "14.30"], 12: ["11.00"], 15: ["9.30", "12.00"] },
  },
  {
    id: "anselm",
    name: "Anselm Gough",
    role: "Dispensing optician",
    note: "Fits frames, mends hinges and tells you when a pair does not suit you.",
    does: ["fitting"],
    free: {
      10: ["10.00", "12.30", "16.15"],
      11: ["11.30", "16.45"],
      12: ["9.15", "13.00"],
      13: ["10.45", "15.00"],
      14: ["9.30", "12.15", "16.30"],
    },
  },
];

export interface Slot {
  key: string;
  day: number;
  time: string;
  person: Person;
}

/** Every free time for one kind of visit, in order. */
export function slotsFor(visit: VisitId): Slot[] {
  return DAYS.flatMap(({ id: day }) =>
    PEOPLE.filter((person) => person.does.includes(visit)).flatMap((person) =>
      (person.free[day] ?? []).map((time) => ({ key: `${day}-${time}`, day, time, person })),
    ),
  );
}

export const dayName = (day: number) =>
  `${DAYS.find((entry) => entry.id === day)?.long ?? ""} ${day} May`;

export interface Reason {
  says: string;
  next: string;
  bring: string;
  visit: VisitId;
}

export const REASONS: Reason[] = [
  {
    says: "Far things look blurred",
    next: "Solveig or Bashir finds the lenses that bring the distance back, and looks at the health of both eyes while you are in the chair. You leave with a written prescription that is yours to use anywhere.",
    bring: "The glasses you have now, even old ones.",
    visit: "test",
  },
  {
    says: "Small print is hard work",
    next: "Close focus gets harder for nearly everybody from the mid forties. We test near and far, then work out whether you need reading glasses, varifocals or only a better lamp.",
    bring: "Something you read every day.",
    visit: "test",
  },
  {
    says: "My glasses are bent or broken",
    next: "Anselm takes them to the bench while you wait. Screws, nose pads and straightening cost nothing, whoever sold you the frame. If a part has to be ordered you hear the price first.",
    bring: "The glasses, and any bits that came off.",
    visit: "fitting",
  },
  {
    says: "I would like contact lenses",
    next: "Yewande measures the front of your eye and tries a pair with you. You practise putting them in and taking them out, then wear trial lenses for a week before you decide.",
    bring: "A prescription from the last two years.",
    visit: "lenses",
  },
  {
    says: "I am thinking about surgery",
    next: "We do not operate, so we have nothing to sell you here. Solveig checks whether your eyes are likely to be suitable, goes through the risks, and writes to a hospital only if you ask.",
    bring: "Old prescriptions, to see what has changed.",
    visit: "surgery",
  },
  {
    says: "My child needs a test",
    next: "Bashir uses pictures, lights and matching games, so nobody has to know their letters. You stay in the room the whole time. There is nothing to pay under sixteen.",
    bring: "Your child, and the toy they trust most.",
    visit: "child",
  },
];

/** The full eye test, minute by minute. The minutes add up to the 40 of the visit. */
export const STEPS = [
  {
    minutes: 5,
    name: "A talk",
    text: "What you notice, what you do all day, what runs in the family.",
  },
  {
    minutes: 5,
    name: "Photographs",
    text: "One picture of the back of each eye. A flash, no touching.",
  },
  {
    minutes: 14,
    name: "Letters and lenses",
    text: "One lens after another until the smallest line is as clear as we can make it. There are no wrong answers, and “they look the same” is a useful one.",
  },
  {
    minutes: 8,
    name: "Eye health",
    text: "Eye pressure, the lens, the nerve and the retina, each looked at in turn.",
  },
  {
    minutes: 8,
    name: "A plain answer",
    text: "What we found, what it means, and what you could do next. Often that is nothing.",
  },
];
