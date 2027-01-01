/** All money is in cents. */
export type Piece = { id: number; cents: number };
export type Entry = { id: number; text: string; when: string; cents: number };
export type JobState = "open" | "waiting" | "paid";
export type Job = { id: number; name: string; done: string; cents: number; state: JobState };

export const TODAY = "Tuesday";

/** What was in the purse before the first line of the list. */
export const BEFORE = 1130;
export const ENTRIES: Entry[] = [
  { id: 3, text: "Bought a comic", when: "Monday", cents: -250 },
  { id: 2, text: "Washed the car", when: "Sunday", cents: 200 },
  { id: 1, text: "Pocket money from Dad", when: "Saturday", cents: 300 },
];

/** One euro is one coin place, and `weekly` comes every Saturday. */
export const WISH = { name: "A kite", euros: 24, saved: 15, weekly: 3 };

export const JOBS: Job[] = [
  {
    id: 1,
    name: "Empty the dishwasher",
    done: "Dishwasher emptied",
    cents: 100,
    state: "open",
  },
  { id: 2, name: "Sweep the path", done: "Path swept", cents: 250, state: "waiting" },
  {
    id: 3,
    name: "Feed the cat next door",
    done: "Cat next door fed",
    cents: 150,
    state: "open",
  },
];

/** Notes and coins, biggest first. Everything from 500 up is paper. */
const KINDS = [2000, 1000, 500, 200, 100, 50, 20, 10];

/** A sum in as few notes and coins as it takes. */
export function pieces(cents: number, firstId: number): Piece[] {
  const found: Piece[] = [];
  let rest = cents;
  for (const kind of KINDS) {
    while (rest >= kind) {
      found.push({ id: firstId + found.length, cents: kind });
      rest -= kind;
    }
  }
  return found;
}

export const add = (all: { cents: number }[]) => all.reduce((sum, one) => sum + one.cents, 0);
export const euros = (cents: number) => `€${(Math.abs(cents) / 100).toFixed(2)}`;

export const PURSE = pieces(BEFORE + add(ENTRIES), 1);
