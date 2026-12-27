/** One hole in the paper: which key, when (in beats), how long. */
export type Hole = { id: string; key: number; at: number; long: number; mine?: boolean };

/** A line of a tune as "midi:beats" pairs; "-" is a rest. */
const line = (text: string) => {
  let at = 0;
  const out: { key: number; at: number; long: number }[] = [];
  for (const word of text.trim().split(/\s+/)) {
    const [key, beats] = word.split(":");
    const long = Number(beats ?? 1);
    if (key !== "-") out.push({ key: Number(key), at, long });
    at += long;
  }
  return out;
};

/** Length of the loop in beats: eight bars of four. */
export const LOOP = 32;

// Frère Jacques, French, traditional. In D.
const frere = line(`
  62 64 66 62  62 64 66 62
  66 67 69:2   66 67 69:2
  69:.5 71:.5 69:.5 67:.5 66 62   69:.5 71:.5 69:.5 67:.5 66 62
  62 57 62:2   62 57 62:2`);

const voice = (name: string, keys: number, late: number): Hole[] =>
  frere.map((n) => ({
    key: n.key + keys,
    long: n.long,
    at: (n.at + late) % LOOP,
    id: `${name}${n.at}`,
  }));

/** The tune as a round: the left hand comes in two bars late and an octave lower, a third voice after four. */
export const round: Hole[] = [];
// Where two voices want the same key at the same time, one hole does for both.
for (const n of [...voice("a", 0, 0), ...voice("b", -12, 8), ...voice("c", 0, 16)])
  if (!round.some((h) => h.key === n.key && h.at < n.at + n.long && n.at < h.at + h.long))
    round.push(n);

export const beatsPlayed = (h: Hole) => h.long - (h.long > 0.5 ? 0.22 : 0.14);

/** Openings for the concert programme. All traditional, or long out of copyright. */
export const openings = {
  frere: line("62 64 66 62 62 64 66 62 66 67 69:2 66 67 69:2"),
  // Ah! vous dirai-je, maman. French, traditional.
  star: line("60 60 67 67 69 69 67:2 65 65 64 64 62 62 60:2"),
  // Beethoven, Bagatelle in A minor, WoO 59.
  elise: line(
    "76:.5 75:.5 76:.5 75:.5 76:.5 71:.5 74:.5 72:.5 69:1.5 60:.5 64:.5 69:.5 71:1.5 64:.5 68:.5 71:.5 72:1.5",
  ),
  // Greensleeves, English, traditional.
  green: line(
    "69 72:2 74 76:1.5 77:.5 76 74:2 71 67:1.5 69:.5 71 72:2 69 69:1.5 68:.5 69 71:2 68 64:2",
  ),
  // Beethoven, last movement of the Ninth.
  joy: line("66 66 67 69 69 67 66 64 62 62 64 66 66:1.5 64:.5 64:2"),
  // American, traditional.
  saints: line("60 64 65 67:5 60 64 65 67:5 60 64 65 67:2 64:2 60:2 64:2 62:4"),
};
export type Opening = keyof typeof openings;

/* Keys. White keys are counted from A0, the left end of a piano. */

const BLACK = new Set([1, 3, 6, 8, 10]);
const names = [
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
/** Black keys do not sit in the middle of the gap: the outer ones of a group lean outwards. */
const lean: Record<number, number> = { 1: -0.09, 3: 0.09, 6: -0.12, 8: 0, 10: 0.12 };

export type PianoKey = { midi: number; black: boolean; x: number };
export const keys: PianoKey[] = [];
let whites = 0;
for (let midi = 21; midi <= 84; midi++) {
  const n = midi % 12;
  const black = BLACK.has(n);
  keys.push({ midi, black, x: black ? whites + lean[n] : whites + 0.5 });
  if (!black) whites++;
}
const at = new Map(keys.map((k) => [k.midi, k]));
export const middle = (midi: number) => at.get(midi)?.x ?? 0;
export const keyName = (midi: number) => `${names[midi % 12]} ${Math.floor(midi / 12) - 1}`;

/** The paper covers G2 to C5: eighteen white keys. */
export const PAPER_FROM = 13;
export const PAPER_KEYS = 18;

/** Your own holes snap to D major, so whatever you punch fits the tune. */
export const scale = keys
  .map((k) => k.midi)
  .filter((m) => m >= 43 && m <= 71 && [2, 4, 6, 7, 9, 11, 1].includes(m % 12));

/** Holes sounding at a moment of the loop. */
export const sounding = (holes: Hole[], pos: number) => {
  const t = ((pos % LOOP) + LOOP) % LOOP;
  return holes.filter((h) => t >= h.at && t < h.at + beatsPlayed(h));
};
