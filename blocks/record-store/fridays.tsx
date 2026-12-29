"use client";

import { type CSSProperties, useState } from "react";
import s from "./record-store.module.css";

const weeks = [
  {
    day: "8 January",
    from: "A wedding DJ in Osterby is clearing the garage.",
    boxes: [
      { style: "Soul", count: 38 },
      { style: "Disco", count: 31 },
      { style: "Pop", count: 19 },
      { style: "Oddities", count: 8 },
    ],
  },
  {
    day: "15 January",
    from: "Two sisters, one shelf, forty years of concerts.",
    boxes: [
      { style: "Jazz", count: 44 },
      { style: "Folk", count: 22 },
      { style: "Songwriters", count: 18 },
    ],
  },
  {
    day: "22 January",
    from: "From a student radio station that went online.",
    boxes: [
      { style: "Post-punk", count: 33 },
      { style: "Electronic", count: 41 },
      { style: "Shoegaze", count: 20 },
      { style: "Hip-hop", count: 14 },
    ],
  },
];

const tones = [
  "var(--sec-accent)",
  "var(--sec-fg)",
  "var(--sec-orange)",
  "var(--sec-sheet)",
  "var(--sec-fg)",
  "var(--sec-accent)",
  "var(--sec-sheet)",
];
/** Fixed pattern, so the shelf is the same on the server and in the browser. */
const spine = (n: number) =>
  ({
    "--tone": tones[(n * n * n + n * 2) % tones.length],
    "--tall": `${100 - ((n * 7) % 5) * 0.9}%`,
    "--wide": 1 + ((n * 11) % 4) * 0.22,
  }) as CSSProperties;

export function Fridays() {
  const [open, setOpen] = useState(0);
  const week = weeks[open];
  const total = week.boxes.reduce((sum, b) => sum + b.count, 0);

  return (
    <section className={s.fridays} id="fridays" aria-labelledby="rs-fridays">
      <h2 id="rs-fridays">New on Fridays</h2>
      <p className={s.rule}>
        On the shelf at 10:00, not a minute before. We put nothing aside from it until noon, so
        everybody gets a fair go.
      </p>
      <fieldset className={s.weeks}>
        <legend className={s.hidden}>Pick a Friday</legend>
        {weeks.map((w, i) => (
          <label key={w.day}>
            <input type="radio" name="week" checked={i === open} onChange={() => setOpen(i)} />
            <span>{w.day}</span>
          </label>
        ))}
      </fieldset>
      <div className={s.shelf} aria-hidden="true">
        {week.boxes.map((b, i) => (
          <div key={b.style} style={{ flexGrow: b.count }}>
            {Array.from({ length: b.count }, (_, n) => n + i * 13).map((n) => (
              <i key={n} style={spine(n)} />
            ))}
          </div>
        ))}
      </div>
      <div className={s.contents} aria-live="polite">
        <p>
          <b>{total} records.</b> {week.from}
        </p>
        <ul>
          {week.boxes.map((b) => (
            <li key={b.style}>
              {b.style} <b>{b.count}</b>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
