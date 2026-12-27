import type { CSSProperties } from "react";
import type { Book } from "./books";
import s from "./bookshop.module.css";
import { RUN, tones } from "./covers";

/** The back of a book. Letters are sized by the spine itself, so it looks the same on the shelf and in the hand. */
export function SpineFace({ book }: { book: Book }) {
  const run = RUN[book.face] * (book.caps ? 1.14 : 1);
  const long = book.title.length * run;
  const two = long > 13.5 || (book.title.length > 21 && book.pages > 380);
  const name = book.author.split(" ").at(-1) ?? "";
  const letters = two ? book.title.length * 0.58 : book.title.length;
  return (
    <span
      className={s.spineFace}
      data-face={book.face}
      data-caps={book.caps}
      data-bands={book.bands}
      data-two={two}
      data-long={long > 7.4}
      style={
        {
          ...tones(book),
          "--fit": (64 / (letters * run)).toFixed(2),
          "--fold": (128 / long).toFixed(2),
          "--name": (21 / (name.length * 0.56)).toFixed(2),
        } as CSSProperties
      }
    >
      <b>{book.title}</b>
      <i>{name}</i>
    </span>
  );
}
