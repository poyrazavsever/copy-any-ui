/** All facts of the school in one place. */

export type Footing = "flat" | "ball" | "air";
type Foot = [x: number, y: number, turn: number, on?: Footing];
export type Step = {
  count: string;
  /** Length in beats. */
  beats: number;
  say: string;
  left: Foot;
  right: Foot;
  /** Where the ribbon is laid on this count. */
  trace: [number, number];
};
export type Style = {
  id: string;
  name: string;
  step: string;
  about: string;
  tempo: number;
  steps: Step[];
};

const L1: Foot = [262, 292, -60];
const R1: Foot = [338, 292, 60];

export const STYLES: Style[] = [
  {
    id: "ballet",
    name: "Ballet",
    step: "First to second position",
    about: "Heels together, knees over toes. The foot slides, it never hops.",
    tempo: 72,
    steps: [
      {
        count: "1",
        beats: 1,
        say: "First position, heels together",
        left: L1,
        right: R1,
        trace: [316, 300],
      },
      {
        count: "2",
        beats: 1,
        say: "Demi-plié, bend both knees",
        left: L1,
        right: R1,
        trace: [318, 262],
      },
      { count: "3", beats: 1, say: "Stretch the knees", left: L1, right: R1, trace: [348, 232] },
      {
        count: "4",
        beats: 1,
        say: "Slide the right foot out, toe stays down",
        left: L1,
        right: [476, 292, 60, "ball"],
        trace: [440, 222],
      },
      {
        count: "5",
        beats: 1,
        say: "Heel down, second position",
        left: L1,
        right: [468, 292, 60],
        trace: [508, 260],
      },
      {
        count: "6",
        beats: 1,
        say: "Demi-plié again, weight in the middle",
        left: L1,
        right: [468, 292, 60],
        trace: [500, 324],
      },
      {
        count: "7",
        beats: 1,
        say: "Stretch, and point the right toe",
        left: L1,
        right: [476, 292, 60, "ball"],
        trace: [430, 354],
      },
      { count: "8", beats: 1, say: "Close to first", left: L1, right: R1, trace: [346, 342] },
    ],
  },
  {
    id: "waltz",
    name: "Waltz",
    step: "The box step",
    about: "Three counts there, three counts back. You end where you began.",
    tempo: 90,
    steps: [
      {
        count: "1",
        beats: 1,
        say: "Left foot forward",
        left: [210, 170, 0],
        right: [270, 340, 0],
        trace: [212, 236],
      },
      {
        count: "2",
        beats: 1,
        say: "Right foot to the side",
        left: [210, 170, 0],
        right: [400, 170, 0],
        trace: [290, 158],
      },
      {
        count: "3",
        beats: 1,
        say: "Left foot closes",
        left: [340, 170, 0],
        right: [400, 170, 0],
        trace: [386, 180],
      },
      {
        count: "4",
        beats: 1,
        say: "Right foot back",
        left: [340, 170, 0],
        right: [400, 340, 0],
        trace: [402, 276],
      },
      {
        count: "5",
        beats: 1,
        say: "Left foot to the side",
        left: [210, 340, 0],
        right: [400, 340, 0],
        trace: [326, 354],
      },
      {
        count: "6",
        beats: 1,
        say: "Right foot closes",
        left: [210, 340, 0],
        right: [270, 340, 0],
        trace: [232, 334],
      },
    ],
  },
  {
    id: "tap",
    name: "Tap",
    step: "Shuffle ball change",
    about: "Four sounds in two beats. Loose ankle, small foot.",
    tempo: 66,
    steps: [
      {
        count: "&",
        beats: 0.5,
        say: "Brush the right toe forward",
        left: [262, 290, -4],
        right: [350, 176, 6, "air"],
        trace: [352, 150],
      },
      {
        count: "1",
        beats: 0.5,
        say: "Brush it back",
        left: [262, 290, -4],
        right: [342, 270, 6, "air"],
        trace: [392, 262],
      },
      {
        count: "&",
        beats: 0.5,
        say: "Right ball down, just behind",
        left: [262, 290, -4, "air"],
        right: [352, 356, 10, "ball"],
        trace: [352, 372],
      },
      {
        count: "2",
        beats: 0.5,
        say: "Change, left foot down",
        left: [262, 290, -4],
        right: [352, 356, 10, "ball"],
        trace: [298, 292],
      },
    ],
  },
  {
    id: "salsa",
    name: "Salsa",
    step: "The basic, on one",
    about: "Small steps. You rest on four and eight, the hips do not.",
    tempo: 150,
    steps: [
      {
        count: "1",
        beats: 1,
        say: "Left foot forward",
        left: [266, 150, 0],
        right: [334, 256, 0],
        trace: [262, 190],
      },
      {
        count: "2",
        beats: 1,
        say: "Weight back on the right",
        left: [266, 150, 0, "ball"],
        right: [334, 256, 0],
        trace: [318, 176],
      },
      {
        count: "3",
        beats: 1,
        say: "Left foot closes",
        left: [266, 256, 0],
        right: [334, 256, 0],
        trace: [330, 236],
      },
      {
        count: "4",
        beats: 1,
        say: "Rest",
        left: [266, 256, 0],
        right: [334, 256, 0],
        trace: [290, 276],
      },
      {
        count: "5",
        beats: 1,
        say: "Right foot back",
        left: [266, 256, 0],
        right: [334, 362, 0],
        trace: [268, 336],
      },
      {
        count: "6",
        beats: 1,
        say: "Weight forward on the left",
        left: [266, 256, 0],
        right: [334, 362, 0, "ball"],
        trace: [322, 356],
      },
      {
        count: "7",
        beats: 1,
        say: "Right foot closes",
        left: [266, 256, 0],
        right: [334, 256, 0],
        trace: [336, 300],
      },
      {
        count: "8",
        beats: 1,
        say: "Rest",
        left: [266, 256, 0],
        right: [334, 256, 0],
        trace: [288, 244],
      },
    ],
  },
  {
    id: "street",
    name: "Street",
    step: "The grapevine",
    about: "Side, behind, side, touch. Learn it once and every party is easier.",
    tempo: 112,
    steps: [
      {
        count: "1",
        beats: 1,
        say: "Right foot to the side",
        left: [140, 236, -4],
        right: [310, 236, 4],
        trace: [250, 206],
      },
      {
        count: "2",
        beats: 1,
        say: "Left foot crosses behind",
        left: [378, 322, -4, "ball"],
        right: [310, 236, 4],
        trace: [350, 190],
      },
      {
        count: "3",
        beats: 1,
        say: "Right foot to the side",
        left: [378, 322, -4],
        right: [470, 236, 4],
        trace: [452, 206],
      },
      {
        count: "4",
        beats: 1,
        say: "Left foot touches",
        left: [404, 236, -4, "ball"],
        right: [470, 236, 4],
        trace: [494, 262],
      },
      {
        count: "5",
        beats: 1,
        say: "Left foot to the side",
        left: [300, 236, -4],
        right: [470, 236, 4],
        trace: [400, 322],
      },
      {
        count: "6",
        beats: 1,
        say: "Right foot crosses behind",
        left: [300, 236, -4],
        right: [232, 322, 4, "ball"],
        trace: [270, 344],
      },
      {
        count: "7",
        beats: 1,
        say: "Left foot to the side",
        left: [140, 236, -4],
        right: [232, 322, 4],
        trace: [140, 316],
      },
      {
        count: "8",
        beats: 1,
        say: "Right foot touches",
        left: [140, 236, -4],
        right: [206, 236, 4, "ball"],
        trace: [150, 244],
      },
    ],
  },
];

export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Saturday"] as const;
export const LEVELS = ["Never danced", "Some steps", "Confident"] as const;
export const AGES = ["Children", "Grown-ups"] as const;

export type Lesson = {
  id: string;
  day: (typeof DAYS)[number];
  time: string;
  name: string;
  who: string;
  age: (typeof AGES)[number];
  level: (typeof LEVELS)[number];
  teacher: string;
  free: number;
};

const row = (
  day: Lesson["day"],
  time: string,
  name: string,
  who: string,
  level: Lesson["level"],
  teacher: string,
  free: number,
): Lesson => ({
  id: `${day}-${time}`,
  day,
  time,
  name,
  who,
  age: who === "Grown-ups" ? "Grown-ups" : "Children",
  level,
  teacher,
  free,
});

export const LESSONS: Lesson[] = [
  row("Monday", "16:15", "Ballet", "Ages 5 to 7", "Never danced", "Odile", 3),
  row("Monday", "18:30", "Waltz", "Grown-ups", "Never danced", "Ruben", 6),
  row("Monday", "19:45", "Ballet", "Grown-ups", "Some steps", "Odile", 2),
  row("Tuesday", "16:30", "Street", "Ages 8 to 11", "Never danced", "Jun", 4),
  row("Tuesday", "18:30", "Tap", "Grown-ups", "Never danced", "Bettina", 5),
  row("Tuesday", "19:45", "Salsa", "Grown-ups", "Some steps", "Ruben", 7),
  row("Wednesday", "16:15", "Tap", "Ages 8 to 11", "Some steps", "Bettina", 2),
  row("Wednesday", "18:30", "Ballet", "Grown-ups", "Never danced", "Odile", 4),
  row("Wednesday", "19:45", "Street", "Grown-ups", "Confident", "Jun", 3),
  row("Thursday", "16:30", "Street", "Ages 12 to 15", "Confident", "Jun", 1),
  row("Thursday", "18:30", "Salsa", "Grown-ups", "Never danced", "Ruben", 8),
  row("Thursday", "19:45", "Tap", "Grown-ups", "Confident", "Bettina", 2),
  row("Saturday", "09:30", "Ballet", "Ages 5 to 7", "Some steps", "Odile", 2),
  row("Saturday", "10:45", "Waltz", "Grown-ups", "Some steps", "Ruben", 4),
];

/** Three trial weeks. Monday 11 January 2027 is the first. */
export function trialDates(day: Lesson["day"]) {
  const first = 11 + { Monday: 0, Tuesday: 1, Wednesday: 2, Thursday: 3, Saturday: 5 }[day];
  return [first, first + 7, first + 14].map((d) => `${day} ${d} January`);
}

export const PRICE = { single: 12, card: 95, month: 54 };

/** What a month of `hours` costs each way. */
export function costs(hours: number) {
  const all = {
    single: hours * PRICE.single,
    card: (hours * PRICE.card) / 10,
    month: PRICE.month,
  };
  const best = (Object.keys(all) as (keyof typeof all)[]).reduce((a, b) =>
    all[b] < all[a] ? b : a,
  );
  return { ...all, best };
}
