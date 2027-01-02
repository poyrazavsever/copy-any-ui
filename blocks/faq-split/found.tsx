import type { Question } from "./questions";

/** Where the words sit in a text, or nothing while fewer than two letters are typed. */
export function places(text: string, words: string) {
  const look = words.trim().toLowerCase();
  const found: number[] = [];
  if (look.length < 2) return found;
  const all = text.toLowerCase();
  for (let at = all.indexOf(look); at >= 0; at = all.indexOf(look, at + look.length)) {
    found.push(at);
  }
  return found;
}

export const hits = (q: Question, words: string) =>
  [q.ask, q.short, ...q.more].reduce((sum, text) => sum + places(text, words).length, 0);

/** The text with every found word inside a mark. */
export function Found({ text, words }: { text: string; words: string }) {
  const size = words.trim().length;
  const found = places(text, words);
  if (!found.length) return text;
  return (
    <>
      {found.map((at, i) => (
        <span key={at}>
          {text.slice(i ? found[i - 1] + size : 0, at)}
          <mark>{text.slice(at, at + size)}</mark>
        </span>
      ))}
      {text.slice(found[found.length - 1] + size)}
    </>
  );
}
