/* What can happen, where it can be heard, and which cords are plugged in at first. */

export const events = [
  { name: "Someone calls you", short: "Calls" },
  { name: "A direct message", short: "Messages" },
  { name: "Someone mentions you", short: "Mentions" },
  { name: "A deadline is near", short: "Deadlines" },
  { name: "A task is given to you", short: "Tasks" },
  { name: "A comment on your work", short: "Comments" },
  { name: "A file is shared", short: "Files" },
];

export const places = [
  { name: "Phone", how: "With a sound", loud: true },
  { name: "Email", how: "To your inbox", loud: false },
  { name: "Desktop", how: "Top right corner", loud: true },
  { name: "Digest", how: "Daily at 17:00", loud: false },
];

export type Wire = `${number}-${number}`;
export const wire = (event: number, place: number): Wire => `${event}-${place}`;

export const factory: Wire[] = [
  "0-0",
  "0-2",
  "1-0",
  "1-2",
  "2-0",
  "2-2",
  "3-0",
  "3-1",
  "4-1",
  "4-2",
  "5-2",
  "5-3",
  "6-3",
];

export type Quiet = {
  on: boolean;
  from: string;
  until: string;
  days: boolean[];
  /** Index of the event that may still ring, or -1. */
  pass: number;
};

export const night: Quiet = {
  on: false,
  from: "22:00",
  until: "07:00",
  days: [true, true, true, true, true, false, false],
  pass: 0,
};

/** During quiet hours the loud places are cut off, except for the one event that may pass. */
export const muted = (quiet: Quiet, event: number, place: number) =>
  quiet.on && places[place].loud && quiet.pass !== event;

/** Where things sit on the board, in percent. The first picture is drawn from the same numbers. */
export const spot = {
  outlet: 29,
  hole: (event: number) => 47.5 + event * 5.3,
  row: (event: number) => ((event + 0.5) / events.length) * 100,
  plate: (place: number) => ((place + 0.5) / places.length) * 100,
};
