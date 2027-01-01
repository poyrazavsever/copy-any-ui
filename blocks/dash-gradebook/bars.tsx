import type { CSSProperties } from "react";
import s from "./dash-gradebook.module.css";
import { type Book, column, pupils, reasons } from "./data";

/** The class as twenty standing bars. Every bar knows its place and glides there when the order changes. */
export function Bars({
  book,
  at,
  sorted,
  chosen,
  onPick,
}: {
  book: Book;
  at: number;
  sorted: boolean;
  chosen: string;
  onPick: (id: string) => void;
}) {
  const values = column(book, at);
  const order = pupils.map((p) => p.id);
  if (sorted) order.sort((a, b) => (values.get(b) ?? -1) - (values.get(a) ?? -1));
  return (
    // biome-ignore lint/a11y/noNoninteractiveTabindex: the row scrolls sideways on small screens
    <section className={s.bars} aria-label="The class as bars" tabIndex={0}>
      <ul style={{ "--many": pupils.length } as CSSProperties}>
        {pupils.map((p) => {
          const value = values.get(p.id) ?? null;
          const mark = at < 6 ? book.marks[p.id][at] : value;
          return (
            <li
              key={p.id}
              style={{ "--place": order.indexOf(p.id), "--value": value ?? 0 } as CSSProperties}
              data-word={reasons(book.marks[p.id], book.weights).length > 0}
            >
              <button
                type="button"
                aria-pressed={chosen === p.id}
                aria-label={`${p.name}, ${value ?? (mark === "excused" ? "excused" : "nothing yet")}`}
                onClick={() => onPick(p.id)}
              >
                <b>{value ?? (mark === "excused" ? "exc" : "○")}</b>
                <i />
                <span>
                  {p.name.slice(0, 3)}
                  <em>{p.name.split(" ")[0].slice(3)}</em>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
