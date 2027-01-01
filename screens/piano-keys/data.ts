export type Hand = "left" | "right";
/** `at` and `long` are in beats, `key` counts half steps: 60 is the C in the middle. */
export type Note = { key: number; at: number; long: number; hand: Hand };
export type Part = { name: string; notes: Note[]; beats: number };
export type Piece = { id: string; name: string; about: string; parts: Part[] };

/** Two octaves, from the C below the middle to the C above it. */
export const LOWEST = 48;
export const HIGHEST = 72;
const STEPS: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const NAMES = [
  "C",
  "C sharp",
  "D",
  "D sharp",
  "E",
  "F",
  "F sharp",
  "G",
  "G sharp",
  "A",
  "A sharp",
  "B",
];
export const isBlack = (key: number) => [1, 3, 6, 8, 10].includes(key % 12);
export const nameOf = (key: number) => NAMES[key % 12] ?? "";

/** "E4:1 F4:.5" reads as: E, one beat, then F, half a beat. "-" is a rest. */
function line(text: string, hand: Hand): Note[] {
  let at = 0;
  const notes: Note[] = [];
  for (const word of text.split(" ")) {
    const [name = "", beats = "1"] = word.split(":");
    const long = Number(beats);
    const key = (Number(name[1]) + 1) * 12 + (STEPS[name[0] ?? ""] ?? 0);
    // Everything below the middle C belongs to the left hand.
    if (name !== "-") notes.push({ key, at, long, hand: key < 60 ? "left" : hand });
    at += long;
  }
  return notes;
}

const part = (name: string, tune: string, under: string): Part => {
  const notes = [...line(tune, "right"), ...line(under, "left")].sort((a, b) => a.at - b.at);
  return { name, notes, beats: Math.max(...notes.map((note) => note.at + note.long)) };
};

/** Three tunes whose rights ran out long ago, with a left hand of single notes written for this app. */
export const PIECES: Piece[] = [
  {
    id: "ode",
    name: "Ode to Joy",
    about: "Ludwig van Beethoven, 1824",
    parts: [
      part(
        "The tune",
        "E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:.5 D4:2",
        "G3:4 B3:4 G3:4 G3:2 B3:2",
      ),
      part(
        "The tune comes home",
        "E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:.5 C4:2",
        "G3:4 B3:4 G3:4 B3:2 G3:2",
      ),
      part(
        "The middle",
        "D4 D4 E4 C4 D4 E4:.5 F4:.5 E4 C4 D4 E4:.5 F4:.5 E4 D4 C4 D4 G3:2",
        "B3:2 G3:2 B3:2 G3:2 B3:2 B3:2",
      ),
      part(
        "Home again",
        "E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:.5 C4:2",
        "G3:4 B3:4 G3:4 B3:2 G3:2",
      ),
    ],
  },
  {
    id: "twinkle",
    name: "Twinkle, Twinkle",
    about: "French song, 18th century",
    parts: [
      part(
        "The star",
        "C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2",
        "G3:4 A3:2 G3:2 A3:2 G3:2 B3:2 G3:2",
      ),
      part(
        "Up above",
        "G4 G4 F4 F4 E4 E4 D4:2 G4 G4 F4 F4 E4 E4 D4:2",
        "G3:2 A3:2 G3:2 B3:2 G3:2 A3:2 G3:2 B3:2",
      ),
      part(
        "The star again",
        "C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2",
        "G3:4 A3:2 G3:2 A3:2 G3:2 B3:2 G3:2",
      ),
    ],
  },
  {
    id: "frere",
    name: "Frère Jacques",
    about: "French round, 18th century",
    parts: [
      part("Frère Jacques", "C4 D4 E4 C4 C4 D4 E4 C4", "G3:4 G3:4"),
      part("Dormez-vous", "E4 F4 G4:2 E4 F4 G4:2", "G3:4 G3:4"),
      part(
        "The morning bells",
        "G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 G4:.5 A4:.5 G4:.5 F4:.5 E4 C4",
        "G3:4 G3:4",
      ),
      part("Ding, dang, dong", "C4 G3 C4:2 C4 G3 C4:2", "-:8"),
    ],
  },
];

export type Place = { piece: string; part: number };
export const keyOf = (place: Place) => `${place.piece}-${place.part}`;
export const pieceOf = (place: Place) =>
  PIECES.find((piece) => piece.id === place.piece) ?? (PIECES[0] as Piece);
export const partOf = (place: Place) => pieceOf(place).parts[place.part] as Part;

/** Notes that start together are one step. It is done when all of them are played. */
export function stepsOf(part: Part) {
  const starts = [...new Set(part.notes.map((note) => note.at))].sort((a, b) => a - b);
  return starts.map((at) => ({ at, notes: part.notes.filter((note) => note.at === at) }));
}

/** Beats in a minute. */
export const SPEEDS = { slow: 56, full: 96 };
export type Speed = keyof typeof SPEEDS;

/**
 * NO SOUND IN THE SAMPLE. Every key that goes down comes through here with its pitch in hertz:
 * connect your sound player and it plays.
 */
export const onSound = (key: number) => 440 * 2 ** ((key - 69) / 12);

/** SAMPLE DATA. Parts that were played without a slip, and the practice of two weeks. */
export const SITS = ["ode-0", "ode-1", "twinkle-0", "twinkle-1", "twinkle-2", "frere-0", "frere-1"];
export const OPEN: Place = { piece: "ode", part: 2 };
export const NEEDS: { place: Place; why: string } = {
  place: { piece: "frere", part: 2 },
  why: "Two slips every time, always at the quick F",
};
export const WEEKS = [
  { name: "This week", minutes: [12, 0, 18, 15, 9, 22, null] },
  { name: "Last week", minutes: [10, 14, 0, 8, 16, 0, 14] },
];
export const DAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
