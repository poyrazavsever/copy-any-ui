import s from "./dash-gradebook.module.css";
import { average, type Book, classAverage, type Pupil, reasons, works } from "./data";

const X = (i: number) => 24 + i * 58.4;
/** The chart starts at 25, lower marks stand on its floor with their number. */
const Y = (v: number) => 120 - (Math.max(v, 25) - 25) * 1.28;

export function Card({
  pupil,
  book,
  note,
  onNote,
  onExcuse,
}: {
  pupil: Pupil;
  book: Book;
  note: string;
  onNote: (text: string) => void;
  onExcuse: (col: number) => void;
}) {
  const marks = book.marks[pupil.id];
  const avg = average(marks, book.weights);
  const all = classAverage(book, works.length);
  const why = reasons(marks, book.weights);
  const points = marks.flatMap((m, i) => (typeof m === "number" ? [{ i, m }] : []));
  const gap = avg === null || all === null ? 0 : Math.round(avg) - all;
  return (
    <section className={s.card} aria-label={pupil.name}>
      <h2>{pupil.name}</h2>
      <p className={s.avg}>
        <b>{avg === null ? "–" : Math.round(avg)}</b>
        <span>
          {avg === null
            ? "no marks yet"
            : gap === 0
              ? "like the class"
              : `${Math.abs(gap)} ${gap > 0 ? "above" : "below"} the class`}
          {why.map((w) => (
            <em key={w}>{w}</em>
          ))}
        </span>
      </p>

      <div className={s.chart}>
        <svg viewBox="0 0 340 162" role="img" aria-label={`Marks of ${pupil.name} in order`}>
          <path className={s.half} d={`M0 ${Y(50)}H340`} />
          <polyline
            className={s.class}
            points={works.map((_, i) => `${X(i)},${Y(classAverage(book, i) ?? 0)}`).join(" ")}
          />
          <polyline className={s.own} points={points.map((p) => `${X(p.i)},${Y(p.m)}`).join(" ")} />
          {points.map((p) => (
            <g key={works[p.i].id}>
              <circle cx={X(p.i)} cy={Y(p.m)} r="5" />
              <text x={X(p.i)} y={Y(p.m) - 11}>
                {p.m}
              </text>
            </g>
          ))}
          {works.map((w, i) => (
            <text key={w.id} className={s.label} x={X(i)} y="156">
              {w.short}
            </text>
          ))}
        </svg>
        <p className={s.key}>The orange line is the class.</p>
      </div>

      {marks.some((m) => m === null) && (
        <ul className={s.missing}>
          {works.map(
            (w, i) =>
              marks[i] === null && (
                <li key={w.id}>
                  {w.name} is missing
                  <button type="button" aria-label={`Excuse ${w.name}`} onClick={() => onExcuse(i)}>
                    Excuse
                  </button>
                </li>
              ),
          )}
        </ul>
      )}

      <label className={s.note}>
        Note
        <textarea
          rows={3}
          placeholder="Only you see this"
          value={note}
          onChange={(e) => onNote(e.target.value)}
        />
      </label>
    </section>
  );
}
