/** Six strings, the thick one first, the way you see them when you look down at your guitar. */
export type Tuning = {
  id: string;
  name: string;
  /** What is different, in a few words. */
  about: string;
  notes: [string, string, string, string, string, string];
};

const STANDARD: Tuning = {
  id: "standard",
  name: "Standard",
  about: "Where nearly every song starts",
  notes: ["E", "A", "D", "G", "B", "E"],
};

export const TUNINGS: Tuning[] = [
  STANDARD,
  {
    id: "drop-d",
    name: "Drop D",
    about: "Only the thickest string goes down",
    notes: ["D", "A", "D", "G", "B", "E"],
  },
  {
    id: "open-g",
    name: "Open G",
    about: "Strum it open and it is a G chord",
    notes: ["D", "G", "D", "G", "B", "D"],
  },
  {
    id: "half-down",
    name: "Half step down",
    about: "Every string one fret lower",
    notes: ["E♭", "A♭", "D♭", "G♭", "B♭", "E♭"],
  },
];

export const standardNote = (string: number) => STANDARD.notes[string];

/** How thick each string is drawn, after a set that starts at .012 inch. The first four are wound. */
export const GAUGES = [10, 8, 6.2, 4.6, 3, 2.2];
export const WOUND = 4;

/**
 * SAMPLE INPUT. Connect your microphone here: find the pitch of what was played and return how far
 * it is from the note, in cents (a hundredth of a fret). Below zero is too low, above is too high.
 * In the sample every play comes after one more turn of the peg.
 */
const TURNS = [
  [-38, -21, -8, 0],
  [26, 9, 0],
  [-31, -14, 0],
  [18, 7, 0],
  [-24, -9, 0],
  [34, 15, 6, 0],
];
export function hear(string: number, plays: number) {
  const turns = TURNS[string] ?? [0];
  return turns[Math.min(plays, turns.length - 1)] ?? 0;
}

/** Nobody hears less than this. */
export const fits = (cents: number) => Math.abs(cents) <= 3;

export type Chord = {
  name: string;
  /** Fret for each string, thick one first. Null is not played, 0 is played open. */
  frets: (number | null)[];
  /** Which finger: 1 is the index finger, 4 the little one, 0 none. */
  fingers: number[];
  /** A good partner for the minute of changes. */
  partner: string;
};

/** The first eight, for standard tuning. */
export const CHORDS: Chord[] = [
  { name: "Em", frets: [0, 2, 2, 0, 0, 0], fingers: [0, 2, 3, 0, 0, 0], partner: "Am" },
  { name: "Am", frets: [null, 0, 2, 2, 1, 0], fingers: [0, 0, 2, 3, 1, 0], partner: "C" },
  { name: "E", frets: [0, 2, 2, 1, 0, 0], fingers: [0, 2, 3, 1, 0, 0], partner: "Am" },
  { name: "A", frets: [null, 0, 2, 2, 2, 0], fingers: [0, 0, 1, 2, 3, 0], partner: "D" },
  { name: "D", frets: [null, null, 0, 2, 3, 2], fingers: [0, 0, 0, 1, 3, 2], partner: "G" },
  { name: "G", frets: [3, 2, 0, 0, 0, 3], fingers: [2, 1, 0, 0, 0, 3], partner: "C" },
  { name: "C", frets: [null, 3, 2, 0, 1, 0], fingers: [0, 3, 2, 0, 1, 0], partner: "G" },
  { name: "Dm", frets: [null, null, 0, 2, 3, 1], fingers: [0, 0, 0, 2, 3, 1], partner: "Am" },
];

export const chordNamed = (name: string) =>
  CHORDS.find((chord) => chord.name === name) ?? (CHORDS[0] as Chord);

/** One minute, as many clean changes as you can. */
export const CHANGE_SECONDS = 60;
