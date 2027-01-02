export const AGES = [7, 11, 15] as const;
export type Age = (typeof AGES)[number];

export type ThingId =
  | "bag"
  | "bottle"
  | "book"
  | "pencils"
  | "goggles"
  | "apple"
  | "exercise"
  | "ruler"
  | "key"
  | "calculator"
  | "headphones";

/** Where a thing lies: centre x and y in desk units, and its turn in degrees. */
export type Pose = readonly [x: number, y: number, turn: number];
type Layout = Record<Age, Partial<Record<ThingId, Pose>>>;

/** The long desk, 140 by 56 units. */
export const WIDE: Layout = {
  7: {
    bottle: [11, 30, -8],
    bag: [37, 30, -5],
    book: [72, 28, 4],
    pencils: [96, 34, 10],
    goggles: [121.5, 13, 5],
    apple: [123, 41, 6],
  },
  11: {
    exercise: [18, 29, -5],
    ruler: [41.5, 28, 6],
    bag: [68, 30, 3],
    apple: [95, 14, -8],
    key: [105, 38, -14],
    bottle: [127, 29, 9],
  },
  15: {
    calculator: [14, 25, -7],
    exercise: [41, 30, 4],
    ruler: [61, 28, -3],
    bag: [85, 30, -3],
    headphones: [120, 17, 9],
    key: [117, 46, 82],
  },
};

/** The same desk on a narrow screen, 84 by 88 units. */
export const SQUARE: Layout = {
  7: {
    bag: [23, 25, -5],
    book: [61, 19, 5],
    goggles: [59, 47, -7],
    bottle: [13, 68, 12],
    apple: [36, 62, 6],
    pencils: [64, 71, 16],
  },
  11: {
    bag: [59, 25, 4],
    exercise: [19, 20, -6],
    apple: [18, 48, -8],
    ruler: [37, 62, 10],
    bottle: [72, 68, -7],
    key: [15, 73, -12],
  },
  15: {
    bag: [24, 25, -4],
    calculator: [62, 17, 6],
    headphones: [61, 48, 9],
    exercise: [18, 69, -5],
    ruler: [41, 64, 5],
    key: [64, 77, 70],
  },
};

/** Where a thing waits while it is not needed. */
export const AWAY_WIDE: Record<ThingId, Pose> = {
  bag: [70, 90, 0],
  bottle: [-12, 34, -30],
  book: [74, 88, 24],
  pencils: [104, 86, 40],
  goggles: [152, 8, 20],
  apple: [150, 44, 90],
  exercise: [-18, 30, -24],
  ruler: [44, 90, 20],
  key: [146, 52, 30],
  calculator: [-14, 20, -30],
  headphones: [156, 18, 40],
};

export const AWAY_SQUARE: Record<ThingId, Pose> = {
  bag: [42, 130, 0],
  bottle: [-10, 74, -20],
  book: [96, 16, 24],
  pencils: [92, 84, 40],
  goggles: [100, 46, 20],
  apple: [-8, 60, -60],
  exercise: [-14, 24, -24],
  ruler: [40, 112, 20],
  key: [-12, 84, -30],
  calculator: [96, 14, 30],
  headphones: [100, 50, 40],
};

export const DESK_LINE: Record<Age, string> = {
  7: "At 7 there is swimming at 11:05, so the goggles come too. The apple is for break.",
  11: "At 11 maths is first, so the ruler comes. The key is for walking home on your own.",
  15: "At 15 it is chemistry, then maths with a calculator. The headphones are for Spanish.",
};

export const YEAR: Record<Age, string> = { 7: "Year 3", 11: "Year 7", 15: "Year 11" };

export type Kind = "lesson" | "pause" | "move" | "own";
export type Hour = {
  /** Minutes after midnight. */
  from: number;
  to: number;
  name: string;
  kind: Kind;
  where: string;
  text: string;
  thing: ThingId;
};

const at = (h: number, m = 0) => h * 60 + m;
export const DAY_START = at(8);
export const DAY_END = at(16);
export const clock = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;

export const DAY: Record<Age, Hour[]> = {
  7: [
    {
      from: at(8),
      to: at(8, 30),
      name: "Gate",
      kind: "own",
      where: "Front yard",
      thing: "bag",
      text: "Mr Baptiste is at the gate from eight. There is toast in the hall for anyone who left home without.",
    },
    {
      from: at(8, 30),
      to: at(8, 45),
      name: "Register",
      kind: "pause",
      where: "Room 2",
      thing: "bag",
      text: "Bags on pegs, names called, and who is having what for lunch.",
    },
    {
      from: at(8, 45),
      to: at(9, 45),
      name: "English",
      kind: "lesson",
      where: "Room 2",
      thing: "book",
      text: "Twenty minutes of reading in pairs, then everyone writes the next page of the same story.",
    },
    {
      from: at(9, 45),
      to: at(10, 45),
      name: "Maths",
      kind: "lesson",
      where: "Room 2",
      thing: "pencils",
      text: "Halves and quarters, first with paper strips and then on paper.",
    },
    {
      from: at(10, 45),
      to: at(11, 5),
      name: "Break",
      kind: "pause",
      where: "Front yard",
      thing: "apple",
      text: "Outside unless it is pouring. Fruit from home or from the bowl.",
    },
    {
      from: at(11, 5),
      to: at(12, 5),
      name: "Swimming",
      kind: "move",
      where: "Town pool",
      thing: "goggles",
      text: "A six minute walk in yellow vests, half an hour in the water with two instructors, and back.",
    },
    {
      from: at(12, 5),
      to: at(13, 5),
      name: "Lunch",
      kind: "pause",
      where: "The hall",
      thing: "bottle",
      text: "Youngest first, at tables of eight with a teacher. Then the yard until the bell.",
    },
    {
      from: at(13, 5),
      to: at(14, 5),
      name: "Science",
      kind: "lesson",
      where: "Garden room",
      thing: "pencils",
      text: "What a bean needs. Four pots, one of them in the cupboard, drawn every Wednesday.",
    },
    {
      from: at(14, 5),
      to: at(15, 5),
      name: "Art",
      kind: "lesson",
      where: "Studio",
      thing: "pencils",
      text: "Printing with cut potatoes. The last ten minutes are a story on the carpet.",
    },
    {
      from: at(15, 5),
      to: at(16),
      name: "Clay club",
      kind: "own",
      where: "Studio",
      thing: "bag",
      text: "For those who stay. Everyone else is picked up at the gate at five past three.",
    },
  ],
  11: [
    {
      from: at(8),
      to: at(8, 30),
      name: "Gate",
      kind: "own",
      where: "Front yard",
      thing: "bag",
      text: "Most of Year 7 come on their own by now. Phones go into the locker until the last bell.",
    },
    {
      from: at(8, 30),
      to: at(8, 45),
      name: "Register",
      kind: "pause",
      where: "Room 9",
      thing: "bag",
      text: "Ten quiet minutes with a book and five for notices.",
    },
    {
      from: at(8, 45),
      to: at(9, 45),
      name: "Maths",
      kind: "lesson",
      where: "Room 9",
      thing: "ruler",
      text: "Measuring angles. The whole class checks whether the corners of the room are square.",
    },
    {
      from: at(9, 45),
      to: at(10, 45),
      name: "English",
      kind: "lesson",
      where: "Room 9",
      thing: "exercise",
      text: "One page of a novel, read twice. What did the writer leave out, and why?",
    },
    {
      from: at(10, 45),
      to: at(11, 5),
      name: "Break",
      kind: "pause",
      where: "Back yard",
      thing: "apple",
      text: "Two ball courts, one quiet corner with benches, and a hatch that sells fruit and rolls.",
    },
    {
      from: at(11, 5),
      to: at(12, 5),
      name: "Geography",
      kind: "move",
      where: "The river",
      thing: "exercise",
      text: "Out with a tape measure to see how fast the water runs on the inside of the bend.",
    },
    {
      from: at(12, 5),
      to: at(13, 5),
      name: "Lunch",
      kind: "pause",
      where: "The hall",
      thing: "bottle",
      text: "Second sitting, half past twelve. Before that, the library is open and so are the courts.",
    },
    {
      from: at(13, 5),
      to: at(14, 5),
      name: "Science",
      kind: "lesson",
      where: "Lab 1",
      thing: "exercise",
      text: "Separating sand, salt and water. Goggles and coats are on the hook by the door.",
    },
    {
      from: at(14, 5),
      to: at(15, 5),
      name: "Spanish",
      kind: "lesson",
      where: "Room 11",
      thing: "exercise",
      text: "Ordering lunch, badly at first. Nobody writes anything for the first half.",
    },
    {
      from: at(15, 5),
      to: at(16),
      name: "Bike club",
      kind: "own",
      where: "Workshop",
      thing: "key",
      text: "Punctures, brakes and chains. At four the school is locked and the walk home begins.",
    },
  ],
  15: [
    {
      from: at(8),
      to: at(8, 30),
      name: "Gate",
      kind: "own",
      where: "Front yard",
      thing: "key",
      text: "The library opens at eight as well, and in Year 11 that is where most of them go.",
    },
    {
      from: at(8, 30),
      to: at(8, 45),
      name: "Register",
      kind: "pause",
      where: "Room 16",
      thing: "bag",
      text: "With the same tutor since Year 7, who also reads every report.",
    },
    {
      from: at(8, 45),
      to: at(9, 45),
      name: "Chemistry",
      kind: "lesson",
      where: "Lab 2",
      thing: "exercise",
      text: "How fast does it react? Marble chips, acid, a stopwatch and a graph by the end.",
    },
    {
      from: at(9, 45),
      to: at(10, 45),
      name: "Maths",
      kind: "lesson",
      where: "Room 16",
      thing: "calculator",
      text: "A past paper in two halves: one with a calculator, one without.",
    },
    {
      from: at(10, 45),
      to: at(11, 5),
      name: "Break",
      kind: "pause",
      where: "Year 11 room",
      thing: "bag",
      text: "Their own room with a kettle. They wash up, or they lose the kettle.",
    },
    {
      from: at(11, 5),
      to: at(12, 5),
      name: "Spanish",
      kind: "lesson",
      where: "Room 11",
      thing: "headphones",
      text: "Listening practice with headphones, then five minutes of talking each with Ms Arroyo.",
    },
    {
      from: at(12, 5),
      to: at(13, 5),
      name: "Lunch",
      kind: "pause",
      where: "The hall",
      thing: "bag",
      text: "Last sitting. Year 11 may eat in town on Wednesdays with a note from home.",
    },
    {
      from: at(13, 5),
      to: at(14, 5),
      name: "History",
      kind: "lesson",
      where: "Room 14",
      thing: "exercise",
      text: "Two sources about the same strike. Which one would you trust, and for what?",
    },
    {
      from: at(14, 5),
      to: at(15, 5),
      name: "English",
      kind: "lesson",
      where: "Room 16",
      thing: "exercise",
      text: "Essay plans on the board. The class picks the weakest one and repairs it.",
    },
    {
      from: at(15, 5),
      to: at(16),
      name: "Study room",
      kind: "own",
      where: "Library",
      thing: "calculator",
      text: "Homework with two teachers in the room, so that the evening at home stays free.",
    },
  ],
};

/** Hours a week. Every age adds up to 25. */
export const SUBJECTS: Record<Age, readonly (readonly [string, number])[]> = {
  7: [
    ["English", 8],
    ["Maths", 5],
    ["Sport and swimming", 3],
    ["Science", 2],
    ["Art", 2],
    ["Music", 2],
    ["History and places", 2],
    ["Spanish", 1],
  ],
  11: [
    ["English", 5],
    ["Maths", 4],
    ["Science", 4],
    ["Spanish", 2],
    ["Geography", 2],
    ["History", 2],
    ["Sport", 2],
    ["Art", 1],
    ["Music", 1],
    ["Workshop", 1],
    ["Computing", 1],
  ],
  15: [
    ["Three sciences", 6],
    ["English", 5],
    ["Maths", 4],
    ["Spanish", 3],
    ["History", 3],
    ["Art", 3],
    ["Sport", 1],
  ],
};

export const MARKS: Record<
  Age,
  { title: string; text: string; subject: string; mark: string; lines: [string, string][] }
> = {
  7: {
    title: "At 7, words and no numbers",
    text: "Until Year 6 a report is written in sentences. Twice a year you sit down with the teacher and your child's own books.",
    subject: "English",
    mark: "Reads alone",
    lines: [
      ["Can do", "Reads a whole chapter and tells you what happened."],
      ["Next", "Full stops, before the story runs away."],
    ],
  },
  11: {
    title: "At 11, words first, then a grade",
    text: "From Year 7 there is a grade from 9 down to 1 in January and June. Work during the term comes back with a comment only.",
    subject: "Maths",
    mark: "5",
    lines: [
      ["Can do", "Measures and draws any angle with care."],
      ["Next", "Write down the step before the answer."],
    ],
  },
  15: {
    title: "At 15, GCSE grades",
    text: "GCSEs are graded 9 to 1, where 4 is a standard pass and 5 a strong one. Trial exams are in January, the real ones start in May.",
    subject: "Chemistry, trial exam",
    mark: "6",
    lines: [
      ["Can do", "Plans a fair test and reads the graph well."],
      ["Next", "Learn the calculations in topic 3 by heart."],
    ],
  },
};

export const FOOD = [
  {
    day: "Monday",
    dish: "Chicken and bacon salad with parmesan",
    other: "Or a baked potato with beans",
    src: "/blocks/private-school/caesar.webp",
    alt: "A green bowl of salad with chicken, tomatoes, croutons and shaved parmesan",
  },
  {
    day: "Tuesday",
    dish: "Big salad with white cheese and sweetcorn",
    other: "Or tomato soup and a cheese roll",
    src: "/blocks/private-school/garden.webp",
    alt: "Green salad with sweetcorn, pomegranate, cucumber and white cheese",
  },
  {
    day: "Wednesday",
    dish: "Fried fish on peas and sweetcorn",
    other: "Or a bean burger with the same peas",
    src: "/blocks/private-school/cod.webp",
    alt: "A piece of fried fish on peas, sweetcorn and green beans",
  },
  {
    day: "Thursday",
    dish: "Warm carrots, tomatoes and olives",
    other: "Or roast chicken with the same carrots",
    src: "/blocks/private-school/saffron.webp",
    alt: "Carrot strips, tomatoes and black olives on a yellow plate",
  },
  {
    day: "Friday",
    dish: "Salmon with broccoli and quinoa",
    other: "Or a vegetable pie",
    src: "/blocks/private-school/salmon.webp",
    alt: "Salmon with herbs on quinoa, with broccoli and sweet potato",
  },
] as const;

export const CLUBS: {
  day: string;
  clubs: { name: string; from: number; to: number; where: string }[];
}[] = [
  {
    day: "Monday",
    clubs: [
      { name: "Chess", from: 6, to: 16, where: "Library" },
      { name: "Junior choir", from: 6, to: 10, where: "The hall" },
      { name: "Running", from: 11, to: 16, where: "The river" },
    ],
  },
  {
    day: "Tuesday",
    clubs: [
      { name: "Football", from: 6, to: 10, where: "Back yard" },
      { name: "Drama", from: 11, to: 16, where: "The hall" },
      { name: "Study room", from: 14, to: 16, where: "Library" },
    ],
  },
  {
    day: "Wednesday",
    clubs: [
      { name: "Clay", from: 6, to: 10, where: "Studio" },
      { name: "Bike club", from: 11, to: 13, where: "Workshop" },
      { name: "Study room", from: 14, to: 16, where: "Library" },
    ],
  },
  {
    day: "Thursday",
    clubs: [
      { name: "Cooking", from: 6, to: 10, where: "Kitchen" },
      { name: "Coding", from: 11, to: 16, where: "Room 11" },
      { name: "Orchestra", from: 6, to: 16, where: "The hall" },
    ],
  },
  {
    day: "Friday",
    clubs: [
      { name: "Board games", from: 6, to: 10, where: "Library" },
      { name: "Climbing", from: 11, to: 16, where: "Town gym" },
      { name: "Film club", from: 11, to: 16, where: "Room 14" },
    ],
  },
];

/* ---------- fees ---------- */
export const FIRST_AGE = 6;
export const LAST_AGE = 15;
export const MAX_CHILDREN = 4;
export const BANDS = [
  { to: 10, name: "Ages 6 to 10", years: "Years 2 to 6", term: 3480 },
  { to: 13, name: "Ages 11 to 13", years: "Years 7 to 9", term: 4260 },
  { to: LAST_AGE, name: "Ages 14 and 15", years: "Years 10 and 11", term: 4620 },
] as const;

export const bandOf = (age: number) => BANDS.find((b) => age <= b.to) ?? BANDS[2];
/** The eldest pays the whole fee, the second 10% less, every further child 20% less. */
export const offFor = (place: number) => (place === 0 ? 0 : place === 1 ? 10 : 20);

export function feesFor<T extends { id: number; age: number }>(children: T[]) {
  const lines = [...children]
    .sort((a, b) => b.age - a.age || a.id - b.id)
    .map((child, place) => {
      const off = offFor(place);
      const full = bandOf(child.age).term;
      return { ...child, off, full, term: (full * (100 - off)) / 100 };
    });
  const term = lines.reduce((sum, l) => sum + l.term, 0);
  return { lines, term, year: term * 3, month: term / 4 };
}

export const pounds = (n: number) =>
  `£${n.toLocaleString("en-GB", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;

/* ---------- getting here ---------- */
export const REGISTER = at(8, 30);
export const WAYS = [
  { how: "On foot", from: "Railway station", minutes: 6 },
  { how: "On foot", from: "Market Square", minutes: 9 },
  { how: "By bike", from: "Netherby Bridge, on the river path", minutes: 14 },
  { how: "Bus 4", from: "Coldwater Hill", minutes: 22 },
  { how: "Bus 9", from: "Eastmoor", minutes: 30 },
] as const;

/* ---------- open mornings ---------- */
export const MORNINGS = [
  {
    id: "jan",
    day: 20,
    month: "January",
    weekday: "Wednesday",
    text: "Lessons are on. You walk through them with two pupils from Year 10.",
    places: [8, 5],
  },
  {
    id: "feb",
    day: 11,
    month: "February",
    weekday: "Thursday",
    text: "Lessons are on, and the orchestra rehearses in the hall all morning.",
    places: [12, 12],
  },
  {
    id: "mar",
    day: 6,
    month: "March",
    weekday: "Saturday",
    text: "No lessons. Every teacher is in their room and children can try the lab.",
    places: [20, 16],
  },
] as const;
export const TIMES = ["9:00", "10:30"] as const;

export const QUESTIONS = [
  [
    "Is there an entrance exam?",
    "No. Your child spends one ordinary day with the class, and we read the last school report. After that we talk with you, usually within a week.",
  ],
  [
    "What happens if a place is not free?",
    "We tell you the same day and offer the waiting list. Classes stop at 16 children, and we do not add a seventeenth chair.",
  ],
  [
    "Is there a uniform?",
    "A green jumper, and that is all. The office has a rail of outgrown ones that you can take for nothing.",
  ],
  [
    "How much homework is there?",
    "Reading every day in the first years. About half an hour in Year 7 and an hour and a half in Year 11, less if they use the study room.",
  ],
  [
    "Can you support a child with dyslexia?",
    "Often, yes. Mrs Sandhu leads learning support and will meet you before you apply. If we think another school would do it better, we will say so.",
  ],
  [
    "What comes after 16?",
    "We have no sixth form. Each pupil gets three meetings about colleges and apprenticeships in Year 11, and we help with the forms.",
  ],
] as const;
