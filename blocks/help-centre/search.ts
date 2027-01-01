import { ANSWERS, type Answer } from "./answers";

/** A small search that forgives typing errors. No library, all answers in memory. */

const SMALL_WORDS = new Set(
  "a an the i my me we you your it is are was be to of in on at for and or do does did how what when can could have has had with from this that not no im its if so but".split(
    " ",
  ),
);

const plain = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f’']/g, "");

const split = (text: string) => plain(text).match(/[a-z0-9]+/g) ?? [];

/** Edits between two words; two swapped letters count as one. */
export function distance(a: string, b: string) {
  const rows = [Array.from({ length: b.length + 1 }, (_, j) => j)];
  for (let i = 1; i <= a.length; i++) {
    rows[i] = [i];
    for (let j = 1; j <= b.length; j++) {
      const change = a[i - 1] === b[j - 1] ? 0 : 1;
      let best = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + change);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        best = Math.min(best, rows[i - 2][j - 2] + 1);
      rows[i][j] = best;
    }
  }
  return rows[a.length][b.length];
}

/** 1 for the same word, less for a beginning or a typing error, 0 for no match. */
export function closeness(typed: string, word: string) {
  if (typed === word) return 1;
  if (typed.length >= 2 && word.startsWith(typed)) return 0.85;
  if (word.length >= 4 && typed.startsWith(word) && typed.length - word.length <= 3) return 0.8;
  const allowed = typed.length >= 7 ? 2 : typed.length >= 4 ? 1 : 0;
  if (!allowed) return 0;
  if (Math.abs(word.length - typed.length) <= allowed && distance(typed, word) <= allowed)
    return 0.6;
  // still typing the word, with an error in it
  if (word.length > typed.length && distance(typed, word.slice(0, typed.length)) <= 1) return 0.5;
  return 0;
}

const INDEX = ANSWERS.map((answer) => ({
  answer,
  fields: [
    { weight: 3, words: split(answer.title) },
    { weight: 2.4, words: split(answer.words) },
    { weight: 1, words: split([answer.lead, ...answer.steps, answer.after ?? ""].join(" ")) },
  ],
}));

const tokens = (query: string) => {
  const all = split(query);
  const useful = all.filter((word) => !SMALL_WORDS.has(word));
  return useful.length > 0 ? useful : all;
};

export type Hit = { answer: Answer; score: number; found: number };

export function search(query: string, limit = 5): Hit[] {
  const typed = tokens(query);
  if (typed.length === 0) return [];
  const table = typed.map((token) =>
    INDEX.map(({ fields }) =>
      Math.max(
        ...fields.map(
          ({ weight, words }) =>
            weight * Math.max(0, ...words.map((word) => closeness(token, word))),
        ),
      ),
    ),
  );
  // a word that is everywhere says little
  const rarity = table.map((row) => 1 + Math.log(INDEX.length / (1 + row.filter(Boolean).length)));
  return INDEX.map(({ answer }, column) => ({
    answer,
    score: table.reduce((sum, row, index) => sum + row[column] * Math.max(0.2, rarity[index]), 0),
    found: table.filter((row) => row[column] > 0).length,
  }))
    .filter((hit) => hit.found >= Math.ceil(typed.length / 2) && hit.score > 1)
    .sort((a, b) => b.score - a.score)
    .filter((hit, _, all) => hit.score > all[0].score * 0.3)
    .slice(0, limit);
}

/** The one answer that fits a longer message, or nothing when unsure. */
export function suggest(message: string): Answer | undefined {
  const typed = [...new Set(tokens(message))].filter((word) => word.length > 2);
  if (typed.length < 2) return undefined;
  const scores = new Map<Answer, number>();
  for (const token of typed)
    for (const hit of search(token, ANSWERS.length))
      scores.set(hit.answer, (scores.get(hit.answer) ?? 0) + hit.score);
  const best = [...scores].sort((a, b) => b[1] - a[1])[0];
  return best && best[1] > 7 ? best[0] : undefined;
}

export type Piece = { key: string; text: string; marked: boolean };

/** Cuts a title into pieces, with the words that were found marked. */
export function mark(text: string, query: string): Piece[] {
  const typed = tokens(query);
  return (text.match(/[\p{L}\p{N}’']+|[^\p{L}\p{N}’']+/gu) ?? []).map((piece, index) => ({
    key: `${index}-${piece}`,
    text: piece,
    marked: split(piece).some((word) => typed.some((token) => closeness(token, word) >= 0.5)),
  }));
}
