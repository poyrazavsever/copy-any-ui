import type { Now } from "./use-song";

export type Line = { at: number; words: string };
export type Track = { id: string; title: string; seconds: number; lines: Line[] };

/** Replace with your own record. Band, songs and words are made up. */
export const RECORD = { band: "Tall Weather", name: "Low Water" };

export const TRACKS: Track[] = [
  {
    id: "ferry",
    title: "Blue Hour Ferry",
    seconds: 204,
    lines: [
      { at: 0, words: "The harbour folds its paper maps" },
      { at: 18, words: "Your coat still smells of rain" },
      { at: 36, words: "We counted lamps along the wall" },
      { at: 54, words: "And lost the count again" },
      { at: 74, words: "Take the late boat with me" },
      { at: 92, words: "Nobody has to steer" },
      { at: 112, words: "The far side keeps a kettle on" },
      { at: 134, words: "And we are nearly there" },
      { at: 160, words: "Take the late boat with me" },
      { at: 182, words: "Nobody has to steer" },
    ],
  },
  {
    id: "salt",
    title: "Salt on the Window",
    seconds: 178,
    lines: [
      { at: 0, words: "You drew a house in window salt" },
      { at: 20, words: "Two rooms, one crooked door" },
      { at: 41, words: "By noon the sun had moved us out" },
      { at: 63, words: "By six you drew one more" },
      { at: 88, words: "Leave it for the morning" },
      { at: 110, words: "Leave the glass alone" },
      { at: 136, words: "Something small and temporary" },
      { at: 156, words: "Still feels like a home" },
    ],
  },
  {
    id: "coat",
    title: "Borrowed Coat",
    seconds: 221,
    lines: [
      { at: 0, words: "Found a ticket in the lining" },
      { at: 24, words: "Row eleven, seat for one" },
      { at: 48, words: "Someone wore this to a party" },
      { at: 72, words: "Someone left before the fun" },
      { at: 100, words: "I will give it back in April" },
      { at: 128, words: "I will sew the button on" },
      { at: 158, words: "It has never been so careful" },
      { at: 188, words: "As the winter you were gone" },
    ],
  },
];

/** Where the app opens: some way into the first song. */
export const FIRST: Now = { track: 0, at: 78, playing: true };

/** The line being sung at a moment. */
export function lineAt(lines: Line[], at: number) {
  let current = 0;
  lines.forEach((line, i) => {
    if (line.at <= at) current = i;
  });
  return current;
}
