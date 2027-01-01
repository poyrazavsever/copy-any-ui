import { type KeyboardEvent, useRef, useState } from "react";
import s from "./dash-gradebook.module.css";
import {
  AVERAGE,
  average,
  type Book,
  classAverage,
  type Mark,
  pupils,
  read,
  reasons,
  show,
  WEIGHTS,
  works,
} from "./data";

type Cell = { row: number; col: number };

export function Table({
  book,
  at,
  chosen,
  onColumn,
  onPupil,
  onOpen,
  onMark,
  onWeight,
  onWrong,
  onUndo,
}: {
  book: Book;
  at: number;
  chosen: string;
  onColumn: (at: number) => void;
  onPupil: (id: string) => void;
  onOpen: (id: string) => void;
  onMark: (id: string, col: number, mark: Mark) => void;
  onWeight: (col: number, weight: number) => void;
  onWrong: (text: string) => void;
  onUndo: () => void;
}) {
  const table = useRef<HTMLTableElement>(null);
  const [draft, setDraft] = useState<(Cell & { text: string }) | null>(null);
  // Tab enters the book at the cell where you left it.
  const [last, setLast] = useState<Cell>({ row: 0, col: 2 });

  const go = (row: number, col: number) => {
    const r = Math.max(0, Math.min(pupils.length - 1, row));
    const c = Math.max(0, Math.min(works.length - 1, col));
    if (r === row && c === col)
      table.current?.querySelector<HTMLInputElement>(`[data-cell="${r}-${c}"]`)?.focus();
    return r === row && c === col;
  };
  const save = () => {
    if (!draft) return;
    const id = pupils[draft.row].id;
    const mark = read(draft.text);
    setDraft(null);
    if (mark === undefined)
      onWrong(`"${draft.text}" is not a mark. Use 0 to 100, or e for excused.`);
    else if (mark !== book.marks[id][draft.col]) onMark(id, draft.col, mark);
  };
  const keys = (e: KeyboardEvent<HTMLInputElement>, row: number, col: number) => {
    const step = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
      Enter: [e.shiftKey ? -1 : 1, 0],
    }[e.key];
    if (step) {
      e.preventDefault();
      // Leaving the cell saves it. At the edge of the book there is nowhere to go, so save here.
      if (!go(row + step[0], col + step[1])) save();
    } else if (e.key === "Escape") {
      setDraft(null);
    } else if ((e.key === "Delete" || e.key === "Backspace") && !draft) {
      e.preventDefault();
      if (book.marks[pupils[row].id][col] !== null) onMark(pupils[row].id, col, null);
    } else if (e.key.toLowerCase() === "e" && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      setDraft(null);
      onMark(pupils[row].id, col, "excused");
    } else if (e.key === "z" && (e.ctrlKey || e.metaKey) && !draft) {
      e.preventDefault();
      onUndo();
    }
  };

  return (
    <section className={s.book} aria-label="Mark book">
      <table ref={table}>
        <thead>
          <tr>
            <th scope="col">Name</th>
            {works.map((w, i) => (
              <th key={w.id} scope="col" data-at={at === i}>
                <button type="button" aria-pressed={at === i} onClick={() => onColumn(i)}>
                  {w.name}
                </button>
                <label>
                  <span className={s.hidden}>Weight of {w.name}</span>
                  <select
                    value={book.weights[i]}
                    onChange={(e) => onWeight(i, Number(e.target.value))}
                  >
                    {WEIGHTS.map((n) => (
                      <option key={n} value={n}>
                        × {n}
                      </option>
                    ))}
                  </select>
                </label>
              </th>
            ))}
            <th scope="col" data-at={at === AVERAGE}>
              <button type="button" aria-pressed={at === AVERAGE} onClick={() => onColumn(AVERAGE)}>
                Average
              </button>
            </th>
          </tr>
        </thead>
        <tbody>
          {pupils.map((p, row) => {
            const marks = book.marks[p.id];
            const avg = average(marks, book.weights);
            return (
              <tr key={p.id} data-chosen={chosen === p.id}>
                <th scope="row">
                  <button type="button" onClick={() => onOpen(p.id)}>
                    {p.name}
                    {reasons(marks, book.weights).length > 0 && (
                      <i>
                        <span className={s.hidden}>, needs a word</span>
                      </i>
                    )}
                  </button>
                </th>
                {works.map((w, col) => {
                  const mine = draft?.row === row && draft.col === col;
                  return (
                    <td key={w.id} data-at={at === col}>
                      <input
                        data-cell={`${row}-${col}`}
                        data-mark={
                          mine || typeof marks[col] === "number" ? "number" : (marks[col] ?? "none")
                        }
                        aria-label={`${p.name}, ${w.name}${marks[col] === null ? ", nothing yet" : ""}`}
                        inputMode="numeric"
                        autoComplete="off"
                        tabIndex={last.row === row && last.col === col ? 0 : -1}
                        value={mine ? draft.text : show(marks[col])}
                        onFocus={(e) => {
                          e.target.select();
                          setLast({ row, col });
                          onPupil(p.id);
                        }}
                        onChange={(e) => setDraft({ row, col, text: e.target.value.slice(0, 4) })}
                        onKeyDown={(e) => keys(e, row, col)}
                        onBlur={save}
                      />
                    </td>
                  );
                })}
                <td data-at={at === AVERAGE}>{avg === null ? "–" : Math.round(avg)}</td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Class</th>
            {[...works.keys(), AVERAGE].map((i) => (
              <td key={i} data-at={at === i}>
                {classAverage(book, i) ?? "–"}
              </td>
            ))}
          </tr>
        </tfoot>
      </table>
    </section>
  );
}
