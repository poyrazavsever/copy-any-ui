import s from "./dash-team-chat.module.css";
import { firstName, PEOPLE, type PersonId } from "./data";

const NAMES = (Object.keys(PEOPLE) as PersonId[]).map(firstName);

/** Plain text with names called by @ and, during a search, the found words. */
export function RichText({ text, find }: { text: string; find?: string }) {
  const word = find?.trim().toLowerCase();
  if (word) {
    const parts: { at: number; text: string; hit: boolean }[] = [];
    const low = text.toLowerCase();
    let from = 0;
    for (let i = low.indexOf(word); i >= 0; i = low.indexOf(word, from)) {
      parts.push({ at: from, text: text.slice(from, i), hit: false });
      parts.push({ at: i, text: text.slice(i, i + word.length), hit: true });
      from = i + word.length;
    }
    parts.push({ at: from, text: text.slice(from), hit: false });
    return parts.map((p) =>
      p.hit ? (
        <mark className={s.hit} key={`h${p.at}`}>
          {p.text}
        </mark>
      ) : (
        p.text
      ),
    );
  }
  let at = 0;
  return text.split(/(@\p{L}+)/u).map((part) => {
    const key = at;
    at += part.length + 1;
    return NAMES.includes(part.slice(1)) && part[0] === "@" ? (
      <strong className={s.call} key={key}>
        {part}
      </strong>
    ) : (
      part
    );
  });
}
