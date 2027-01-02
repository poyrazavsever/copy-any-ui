import { ALLERGENS, type AllergenId } from "./allergens";

/** A bit of a word. `ids` names the allergens it stands for; `may` is set after "may contain". */
export type Piece = { text: string; ids: AllergenId[]; may: boolean };
/** Pieces with no space between them, such as "hazelnuts" and its comma. */
export type Word = Piece[];

const MEANS = new Map<string, AllergenId[]>();
for (const { id, words } of ALLERGENS)
  for (const word of words.split(" ")) {
    const plain = word.replace("_", " ");
    MEANS.set(plain, [...(MEANS.get(plain) ?? []), id]);
  }

// Longest first, so "brazil nuts" is found before "brazil".
const TERMS = [...MEANS.keys()].sort((a, b) => b.length - a.length);
const TERM = `(?:${TERMS.join("|").replaceAll(" ", "[\\s-]+")})(?:e?s)?`;

/** Words that only look like an allergen. The part in the second group is left out of the search. */
const LOOKALIKES = [
  // "Almond milk chocolate" is milk chocolate, so that one still counts.
  /\b(coconut|oat|rice|almond|soya?|cashew|hazelnut|hemp|pea)([\s-]+milk)\b(?![\s-]+(?:chocolate|powder|solids))/gi,
  /\b(cocoa|shea|peanut|almond|cashew|hazelnut|nut)([\s-]+butter)\b/gi,
  /\b(coconut)([\s-]+(?:cream|yogh?urt))\b/gi,
  /\b()(butter[\s-]?beans?|cream of tartar|crab[\s-]+apples?|oyster[\s-]+mushrooms?)\b/gi,
  /\b()((?:pine|tiger)[\s-]+nuts?)\b/gi,
  /\b(bean)([\s-]+curds?)\b/gi,
  // "Milk free" and "free from milk or eggs". After a comma it counts again: better one mark too many.
  new RegExp(`\\b()(${TERM}[\\s-]+free)\\b(?![\\s-]+range)`, "gi"),
  new RegExp(`\\b()(free (?:from|of) ${TERM}(?: (?:and|or) ${TERM})*)\\b`, "gi"),
];

const MAY = /\b(?:may (?:also )?contain|traces? of|(?:made|produced|packed) in an? )[^.\n]*/gi;

/** Splits a label into words and says which of them are allergens. */
export function readLabel(text: string): Word[] {
  let search = text;
  for (const look of LOOKALIKES)
    search = search.replace(
      look,
      (_, keep: string, drop: string) => keep + " ".repeat(drop.length),
    );
  const doubts = [...text.matchAll(MAY)].map((m) => [m.index, m.index + m[0].length] as const);

  const words: Word[] = [];
  let open = false;
  const add = (piece: Piece) => {
    const last = words[words.length - 1];
    if (open && last) last.push(piece);
    else words.push([piece]);
    open = true;
  };
  const addPlain = (plain: string) => {
    for (const part of plain.split(/(\s+)/)) {
      if (/^\s+$/.test(part)) open = false;
      else if (part) add({ text: part, ids: [], may: false });
    }
  };

  let at = 0;
  for (const hit of search.matchAll(new RegExp(`\\b${TERM}\\b`, "gi"))) {
    const end = hit.index + hit[0].length;
    addPlain(text.slice(at, hit.index));
    add({
      text: text.slice(hit.index, end),
      ids: meaning(hit[0]),
      may: doubts.some(([from, to]) => hit.index >= from && hit.index < to),
    });
    at = end;
  }
  addPlain(text.slice(at));
  return words;
}

function meaning(found: string): AllergenId[] {
  const word = found.toLowerCase().replace(/[\s-]+/g, " ");
  return (
    MEANS.get(word) ?? MEANS.get(word.replace(/s$/, "")) ?? MEANS.get(word.replace(/es$/, "")) ?? []
  );
}

export const isMine = (piece: Piece, mine: AllergenId[]) =>
  piece.ids.some((id) => mine.includes(id));

export type Verdict = { fine: boolean; has: AllergenId[]; may: AllergenId[] };

/** "May contain" is not fine either: the app never decides that a trace is all right. */
export function judge(words: Word[], mine: AllergenId[]): Verdict {
  const pieces = words.flat();
  const inIt = (id: AllergenId, may: boolean) =>
    pieces.some((piece) => piece.may === may && piece.ids.includes(id));
  const has = mine.filter((id) => inIt(id, false));
  const may = mine.filter((id) => !has.includes(id) && inIt(id, true));
  return { fine: has.length + may.length === 0, has, may };
}

/** "milk, nuts and sesame" */
export function names(ids: AllergenId[]) {
  const all = ids.map((id) => ALLERGENS.find((one) => one.id === id)?.short ?? id);
  return all.length < 2
    ? all.join("")
    : `${all.slice(0, -1).join(", ")} and ${all[all.length - 1]}`;
}

/** What the verdict rests on, in a sentence. */
export function reason({ fine, has, may }: Verdict) {
  if (fine) return "None of yours found. Reads English only.";
  return [has.length && `Contains ${names(has)}.`, may.length && `May contain ${names(may)}.`]
    .filter(Boolean)
    .join(" ");
}
