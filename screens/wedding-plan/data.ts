/** Sample data: replace it with your own wedding. */
export const WEDDING = {
  couple: "Nora and Emil",
  date: "Saturday 12 June",
  daysLeft: 39,
  budget: 16000,
  paid: [
    { what: "The farmhouse", sum: 4800 },
    { what: "Dinner and cake", sum: 3150 },
    { what: "Dress and suit", sum: 1900 },
    { what: "Photos", sum: 900 },
    { what: "Rings", sum: 610 },
  ],
};

/** In order of date. `costs` goes to the money once it is ticked. */
export type Task = { id: string; title: string; when: string; costs?: number; chairs?: boolean };
export const TASKS: Task[] = [
  { id: "cake", title: "Taste the two cakes", when: "Thursday 6 May" },
  { id: "chairs", title: "Find everyone a chair", when: "Saturday 8 May", chairs: true },
  { id: "florist", title: "Pay the florist", when: "Monday 10 May", costs: 640 },
  { id: "trains", title: "Send Edda the train times", when: "Friday 14 May" },
  { id: "dress", title: "Second dress fitting", when: "Wednesday 19 May" },
  { id: "song", title: "Choose the first song", when: "Sunday 23 May" },
  { id: "band", title: "Pay the band", when: "Monday 31 May", costs: 850 },
  { id: "kitchen", title: "Tell the kitchen who eats what", when: "Friday 4 June" },
];

export type TableId = "poppy" | "anemone" | "ranunculus";
/** Eight chairs each, clockwise from the top; null is a free chair. */
export type Seats = Record<TableId, (string | null)[]>;

export const TABLES: { id: TableId; name: string; picture: number; shape: number }[] = [
  { id: "poppy", name: "Poppy", picture: require("./pictures/poppy.webp"), shape: 440 / 523 },
  {
    id: "anemone",
    name: "Anemone",
    picture: require("./pictures/anemone.webp"),
    shape: 440 / 436,
  },
  {
    id: "ranunculus",
    name: "Ranunculus",
    picture: require("./pictures/ranunculus.webp"),
    shape: 440 / 402,
  },
];

export const SEATS: Seats = {
  poppy: ["Nora", "Emil", "Ruth", "Bram", "Oda", null, "Jonas", null],
  anemone: ["Hedda", "Pim", "Salka", "Arno", "Tilde", "Juno", "Vito", null],
  ranunculus: ["Edda", "Casper", "Wilma", "Ilse", "Otto", "Fenna", "Lars", "Greta"],
};
const WAITING = ["Mika", "Selma", "Theo"];
export const GUESTS = [...Object.values(SEATS).flat(), ...WAITING].filter(
  (name): name is string => name !== null,
);

/** Who should not sit side by side, and how to say so kindly. */
const APART = [
  { pair: ["Bram", "Oda"], says: "Bram and Oda would rather sit apart." },
  { pair: ["Vito", "Theo"], says: "Side by side, Vito and Theo only talk boats." },
];

export const waiting = (seats: Seats) => {
  const seated = Object.values(seats).flat();
  return GUESTS.filter((name) => !seated.includes(name));
};

/** The first pair at this table that sits side by side and should not. */
export const clash = (chairs: (string | null)[]) =>
  APART.find(({ pair: [one = "", two = ""] }) => {
    const gap = Math.abs(chairs.indexOf(one) - chairs.indexOf(two));
    return chairs.includes(one) && chairs.includes(two) && (gap === 1 || gap === 7);
  });

/** Puts a guest on a chair. Whoever sat there takes the guest's old place. */
export function sit(seats: Seats, name: string, table: TableId, chair: number): Seats {
  const other = seats[table][chair] ?? null;
  const moved = (chairs: (string | null)[]) => chairs.map((who) => (who === name ? other : who));
  const next: Seats = {
    poppy: moved(seats.poppy),
    anemone: moved(seats.anemone),
    ranunculus: moved(seats.ranunculus),
  };
  next[table][chair] = name;
  return next;
}

/** Takes a guest off their chair again. */
export function stand(seats: Seats, name: string): Seats {
  const freed = (chairs: (string | null)[]) => chairs.map((who) => (who === name ? null : who));
  return {
    poppy: freed(seats.poppy),
    anemone: freed(seats.anemone),
    ranunculus: freed(seats.ranunculus),
  };
}

/** Times are minutes after midnight. */
export type Moment = { title: string; at: number; lasts: number; where: string; who: string };
export const MOMENTS: Moment[] = [
  { title: "Hair", at: 540, lasts: 120, where: "Upstairs room", who: "Nora, Ruth and Hedda" },
  { title: "Photos", at: 690, lasts: 60, where: "Behind the barn", who: "Nora, Emil and Salka" },
  { title: "Guests arrive", at: 780, lasts: 15, where: "The gate", who: "Jonas and Pim" },
  { title: "We say yes", at: 810, lasts: 45, where: "Under the lime tree", who: "Everyone" },
  { title: "Cake", at: 855, lasts: 105, where: "The garden", who: "Tilde cuts, Arno pours" },
  { title: "Dinner", at: 1020, lasts: 120, where: "The long hall", who: "Everyone" },
  { title: "Speeches", at: 1140, lasts: 45, where: "The long hall", who: "Ruth, then Jonas" },
  { title: "First dance", at: 1200, lasts: 225, where: "The barn", who: "Nora and Emil" },
  { title: "Last dance", at: 1425, lasts: 10, where: "The barn", who: "Everyone still standing" },
];
export const STEP = 15;
const OPENS = 480;
const CLOSES = 1470;

export const clock = (minutes: number) =>
  `${String(Math.floor(minutes / 60) % 24).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

/** Why a moment can't move that way, or null when it can. Everything after it comes along. */
export function stuck(starts: number[], index: number, by: number): string | null {
  const last = MOMENTS.length - 1;
  if (by > 0) {
    const end = (starts[last] ?? 0) + (MOMENTS[last]?.lasts ?? 0);
    return end + by > CLOSES ? `The barn closes at ${clock(CLOSES)}.` : null;
  }
  const before = MOMENTS[index - 1];
  const free = before ? (starts[index - 1] ?? 0) + before.lasts : OPENS;
  if ((starts[index] ?? 0) + by >= free) return null;
  return before
    ? `${before.title} needs until ${clock(free)}.`
    : `The house opens at ${clock(OPENS)}.`;
}

export const euros = (sum: number) => `€${String(sum).replace(/\B(?=(\d{3})+$)/g, ",")}`;
