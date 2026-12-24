export type Song = {
  name: string;
  by: string;
  /** Length in seconds. */
  long: number;
  /** What the little synthesiser plays: root note, beats a minute, and the chord steps. */
  tune: { root: number; pace: number; steps: number[] };
};

const me = "Ilse Marrow";

export const album = { name: "Embers, Kept", by: me };

export const songs: Song[] = [
  { name: "Pilot Light", by: me, long: 192, tune: { root: 45, pace: 72, steps: [0, 5, 3, 7] } },
  {
    name: "Coal Street",
    by: `${me} with Tom Adair`,
    long: 166,
    tune: { root: 43, pace: 84, steps: [0, 3, 8, 5] },
  },
  { name: "Everything Hums", by: me, long: 245, tune: { root: 41, pace: 66, steps: [0, 7, 5, 3] } },
  { name: "Low Ceiling", by: me, long: 178, tune: { root: 46, pace: 92, steps: [0, 8, 3, 10] } },
  {
    name: "Match, Unstruck",
    by: `${me} with Noor Bly`,
    long: 214,
    tune: { root: 40, pace: 76, steps: [0, 3, 5, 3] },
  },
  { name: "Night Shift", by: me, long: 228, tune: { root: 48, pace: 100, steps: [0, 10, 8, 5] } },
  {
    name: "Warm Side of the Wall",
    by: me,
    long: 220,
    tune: { root: 44, pace: 70, steps: [0, 5, 8, 7] },
  },
  { name: "Furnace Room", by: me, long: 139, tune: { root: 38, pace: 112, steps: [0, 0, 3, 10] } },
  { name: "Two Sweaters", by: me, long: 183, tune: { root: 47, pace: 80, steps: [0, 7, 3, 5] } },
  {
    name: "Banked Overnight",
    by: `${me} with Tom Adair`,
    long: 312,
    tune: { root: 41, pace: 58, steps: [0, 8, 5, 3] },
  },
];

/** Where each song begins on the album, in seconds. */
export const starts = songs.map((_, i) => songs.slice(0, i).reduce((sum, x) => sum + x.long, 0));
export const total = songs.reduce((sum, x) => sum + x.long, 0);

/** The album is a loop: any second, also a negative one, is somewhere on it. */
export function find(at: number) {
  const t = ((at % total) + total) % total;
  let song = songs.length - 1;
  while (starts[song] > t) song--;
  return { song, into: t - starts[song] };
}

export const clock = (sec: number) =>
  `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;
