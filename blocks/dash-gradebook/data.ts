/** A number from 0 to 100, "excused", or null for work that has not come in. */
export type Mark = number | "excused" | null;
export type Work = { id: string; name: string; short: string };
export type Pupil = { id: string; name: string; note: string };
export type Book = { marks: Record<string, Mark[]>; weights: number[] };

export const works: Work[] = [
  { id: "diary", name: "Reading diary", short: "Diary" },
  { id: "spelling", name: "Spelling test", short: "Spelling" },
  { id: "essay", name: "Essay", short: "Essay" },
  { id: "poem", name: "Poem by heart", short: "Poem" },
  { id: "play", name: "Short play", short: "Play" },
  { id: "report", name: "Book report", short: "Report" },
];
/** In the lists of columns the average stands after the six pieces of work. */
export const AVERAGE = works.length;
export const WEIGHTS = [0, 1, 2, 3, 4, 5];
export const PASS = 50;

const rows: [string, Mark[], string?][] = [
  ["Ada M.", [82, 91, 78, 85, 80, 88]],
  ["Bilal S.", [64, 58, 71, 69, 75, 66]],
  [
    "Cosmo R.",
    [45, 52, 41, 60, 58, 39],
    "Reads well aloud. Writing takes him longer than the lesson.",
  ],
  ["Delia F.", [90, 84, 93, 88, 92, 95]],
  ["Emre K.", [70, 66, null, 74, 68, null], "Was at a sports week when the essay was due."],
  ["Fenna V.", [76, 79, 72, "excused", 81, 77]],
  ["Goran P.", [55, 61, 58, 49, 66, 63]],
  ["Hattie L.", [88, 73, 86, 90, 84, 82]],
  ["Ilse B.", [60, 47, 65, 72, 70, 59]],
  ["Jonah T.", [38, 55, 44, 51, null, 47], "Asked for a quiet place to work on Thursdays."],
  ["Keira N.", [79, 88, 83, 76, 78, 85]],
  ["Lio C.", [67, 70, 62, 80, 73, 69]],
  ["Mina H.", [93, 96, 89, 91, 87, 94]],
  ["Nuno A.", [58, 64, 54, 63, 71, 60]],
  ["Olwen G.", [84, 77, 80, 82, 90, 79]],
  ["Petra Z.", [72, 81, 76, 68, 74, null]],
  ["Quincy D.", [null, 62, 57, null, 64, 55]],
  ["Rafi O.", [65, 59, 74, 78, 82, 71]],
  ["Suri W.", [86, 90, 91, 79, 85, 87]],
  ["Yannick E.", [49, 68, 60, 66, 62, 57]],
];

export const pupils: Pupil[] = rows.map(([name, , note]) => ({
  id: name.split(" ")[0].toLowerCase(),
  name,
  note: note ?? "",
}));
export const firstBook: Book = {
  marks: Object.fromEntries(rows.map(([name, marks]) => [name.split(" ")[0].toLowerCase(), marks])),
  weights: [1, 1, 3, 1, 2, 2],
};

/** The weighted average of what is there. Missing and excused work does not count. */
export function average(marks: Mark[], weights: number[]): number | null {
  let sum = 0;
  let weight = 0;
  marks.forEach((m, i) => {
    if (typeof m !== "number") return;
    sum += m * weights[i];
    weight += weights[i];
  });
  return weight ? sum / weight : null;
}

/** One column of the book as plain numbers, the average rounded to whole points. */
export function column(book: Book, at: number): Map<string, number | null> {
  return new Map(
    pupils.map((p) => {
      const marks = book.marks[p.id];
      const value = at === AVERAGE ? average(marks, book.weights) : marks[at];
      return [p.id, typeof value === "number" ? Math.round(value) : null];
    }),
  );
}
export function classAverage(book: Book, at: number): number | null {
  const all = pupils
    .map((p) => (at === AVERAGE ? average(book.marks[p.id], book.weights) : book.marks[p.id][at]))
    .filter((v) => typeof v === "number");
  return all.length ? Math.round(all.reduce((a, b) => a + b, 0) / all.length) : null;
}

/** Why somebody needs a word, or an empty list. */
export function reasons(marks: Mark[], weights: number[]): string[] {
  const missing = marks.filter((m) => m === null).length;
  const avg = average(marks, weights);
  const why: string[] = [];
  if (avg !== null && Math.round(avg) < PASS) why.push(`Average under ${PASS}`);
  if (missing > 1) why.push(`${missing} pieces missing`);
  return why;
}

/** What was typed, or undefined when it is no mark. */
export function read(text: string): Mark | undefined {
  const t = text.trim().toLowerCase();
  if (t === "") return null;
  if (t === "e" || t === "exc" || t === "excused") return "excused";
  if (!/^\d{1,3}$/.test(t) || Number(t) > 100) return undefined;
  return Number(t);
}
export const show = (m: Mark) => (m === null ? "" : m === "excused" ? "exc" : String(m));
