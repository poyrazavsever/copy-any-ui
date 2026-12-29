/** Everything the salon knows about sizes, coats, prices and minutes. */

export type Coat = "curly" | "long" | "wire";
export type Visit = "groom" | "puppy";

export const COATS: { id: Coat; name: string; like: string }[] = [
  { id: "curly", name: "Curly", like: "Poodles and their crosses" },
  { id: "long", name: "Long", like: "Collies, spaniels, setters" },
  { id: "wire", name: "Wire", like: "Terriers, schnauzers" },
];

export const SIZES = [
  { name: "Small", range: "up to 9 kg", from: 0, typical: 7 },
  { name: "Medium", range: "10 to 19 kg", from: 10, typical: 14 },
  { name: "Large", range: "20 to 34 kg", from: 20, typical: 27 },
  { name: "Giant", range: "35 kg and up", from: 35, typical: 45 },
];

export const MIN_KG = 2;
export const MAX_KG = 70;

const PRICES: Record<Coat, number[]> = {
  curly: [44, 56, 72, 94],
  long: [40, 50, 64, 84],
  wire: [42, 54, 68, 88],
};

export const PUPPY_PRICE = 18;
export const PUPPY_MINUTES = 30;
export const FROM_PRICE = Math.min(...Object.values(PRICES).flat());

type Step = {
  title: string;
  text: string;
  minutes: number[];
  extra?: Partial<Record<Coat, number[]>>;
};

const STEPS: Step[] = [
  {
    title: "Hello, and a look over",
    text: "On the floor, off the lead. We feel for knots and sore spots and agree the length with you.",
    minutes: [10, 10, 10, 10],
  },
  {
    title: "Brush out",
    text: "Knots come out dry, before the bath. Water only pulls them tighter.",
    minutes: [10, 15, 20, 30],
    extra: { curly: [5, 5, 10, 10], long: [5, 10, 15, 15] },
  },
  {
    title: "Bath, twice",
    text: "Lukewarm water and dog shampoo. The first wash lifts the dirt, the second cleans.",
    minutes: [10, 15, 20, 25],
  },
  {
    title: "Towel, then dryer",
    text: "Two towels first, so the dryer runs for less time and on low.",
    minutes: [15, 25, 30, 40],
  },
  {
    title: "Trim",
    text: "Scissors for long coats, clippers for curls, and wire coats stripped by hand.",
    minutes: [25, 30, 35, 45],
    extra: { curly: [5, 5, 5, 10], wire: [10, 15, 20, 20] },
  },
  {
    title: "Nails and ears",
    text: "Tips only, and a wipe of the outer ear. Anything red, we tell you to see your vet.",
    minutes: [10, 10, 10, 10],
  },
  {
    title: "Biscuit",
    text: "You get a text when the trim is done, so nobody waits long at the door.",
    minutes: [5, 5, 5, 5],
  },
];

export const sizeOf = (kg: number) => SIZES.findLastIndex((size) => kg >= size.from);

export const priceOf = (size: number, coat: Coat) => PRICES[coat][size];

export const stepsFor = (size: number, coat: Coat) =>
  STEPS.map((step) => ({
    title: step.title,
    text: step.text,
    minutes: step.minutes[size] + (step.extra?.[coat]?.[size] ?? 0),
  }));

export const minutesFor = (size: number, coat: Coat) =>
  stepsFor(size, coat).reduce((sum, step) => sum + step.minutes, 0);

/** 570 becomes "9.30". */
export const clock = (minutes: number) =>
  `${Math.floor(minutes / 60)}.${String(minutes % 60).padStart(2, "0")}`;

/** 95 becomes "1 h 35". */
export const spell = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return `${rest} min`;
  return rest ? `${hours} h ${String(rest).padStart(2, "0")}` : `${hours} h`;
};

export const DAYS = ["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const STARTS = [540, 690, 840];
/** Day and start of the tables that are gone. */
export const TAKEN = new Set(["0-690", "1-540", "2-840", "3-690", "4-540", "4-690"]);
/** Tuesday at nine: one dog in the building. */
export const QUIET = "0-540";
