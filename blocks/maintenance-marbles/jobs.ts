/*
 * A fixed example. In your own site `jobs` comes from your status feed, `left` is the time until
 * you open, and every job that ends sends one marble down the run.
 */
export type Tint = "red" | "yellow" | "green";
export type Job = { name: string; time: string; tint: Tint };

export const jobs: Job[] = [
  { name: "Close the shop", time: "13:00", tint: "yellow" },
  { name: "Copy every album", time: "13:12", tint: "red" },
  { name: "Check the copy", time: "13:31", tint: "red" },
  { name: "Move accounts", time: "13:48", tint: "green" },
  { name: "Move saved addresses", time: "13:55", tint: "green" },
  { name: "Start the new machines", time: "14:10", tint: "yellow" },
  { name: "Move baskets", time: "14:24", tint: "green" },
  { name: "Move photos, first half", time: "14:36", tint: "red" },
  { name: "Move photos, second half", time: "15:30", tint: "red" },
  { name: "Build the new search", time: "16:15", tint: "yellow" },
  { name: "Place a test order", time: "16:45", tint: "green" },
  { name: "Read it all once more", time: "17:10", tint: "yellow" },
];

/** Jobs in the tube when the page opens. The next one is already waiting in the lift. */
export const DONE = 7;
export const OPENS = "17:30";
/** Seconds from the moment the page loads (14:36) until it opens. */
export const LEFT = 2 * 3600 + 54 * 60;
/** Marbles for visitors, waiting at the foot of the lift. */
export const SPARE = 5;

export const works = [
  ["Orders you placed", "are printed and posted as usual"],
  ["Parcel tracking", "works from the link in your email"],
  ["Your photos", "are safe, and nobody has to upload twice"],
  ["The phone", "01632 960 148, until 18:00 today"],
];

export const clock = (seconds: number) => {
  const s = Math.max(0, seconds);
  const two = (n: number) => String(Math.floor(n)).padStart(2, "0");
  return `${Math.floor(s / 3600)}:${two((s / 60) % 60)}:${two(s % 60)}`;
};
