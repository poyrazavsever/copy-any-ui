/** Everything here is sample data: put the person's own day, habit and reasons in its place. */
export const DAY = 46;
/** What smoking used to cost: cigarettes a day, and a pack in cents. */
export const HABIT = { daily: 14, pack: 20, price: 800 };
/** From this day on the view is as clear as it gets. */
export const CLEAR = 60;

export type Slip = { day: number; why: string };
export const SLIPS: Slip[] = [{ day: 19, why: "with friends" }];
export const WHYS = ["stress", "coffee", "with friends", "no idea"];

export const REASONS = [
  "To take the stairs with Nora on my back.",
  "To smell the sea before I see it.",
  "To stop planning my day around the next one.",
];

/** One at a time, small enough to do right now. */
export const INSTEAD = [
  "Drink a glass of cold water.",
  "Walk to the end of the street and back.",
  "Text someone who knows you stopped.",
  "Peel an orange, slowly.",
  "Brush your teeth.",
];
/** How long one wave lasts, in seconds, and where it stands when the page is opened on its own. */
export const WAVE = 180;
export const INTO = 66;

const ONE = HABIT.price / HABIT.pack;
/** Cents kept after this many days: what you would have spent, less what a slip took back. */
export const kept = (day: number, slips: Slip[]) =>
  day * HABIT.daily * ONE - slips.filter((slip) => slip.day <= day).length * ONE;
export const euros = (cents: number) =>
  `€${(cents / 100).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
/** The first weeks change the most, so the air clears quickly and then more slowly. */
export const clearOn = (day: number) => Math.sqrt(Math.min(day / CLEAR, 1));
export const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
