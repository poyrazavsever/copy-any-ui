"use client";

import { type CSSProperties, useState } from "react";
import { countBack } from "./data";
import s from "./tailor-alterations.module.css";

const FITTINGS = [
  {
    before: 84,
    when: "Twelve weeks before",
    title: "First fitting, 60 minutes",
    text: "Bring the shoes. We pin the hem and the bodice, and write down one fixed price.",
  },
  {
    before: 42,
    when: "Six weeks before",
    title: "Second fitting, 45 minutes",
    text: "The seams are only tacked, so everything can still move. Sit, dance, lift your arms.",
  },
  {
    before: 14,
    when: "Two weeks before",
    title: "Last fitting, 30 minutes",
    text: "The dress is finished. Whoever helps you dress learns the buttons and the bustle.",
  },
  {
    before: 3,
    when: "Three days before",
    title: "Pressed and packed",
    text: "Steamed, hung in a long bag and ready to collect.",
  },
];

export function Wedding() {
  const [date, setDate] = useState("2027-06-12");
  const day = countBack(date, 0);
  return (
    <section className={s.wedding} id="wedding" aria-labelledby="wedding-title">
      <header>
        <h2 id="wedding-title">A wedding dress takes four visits</h2>
        <label className={s.field}>
          The wedding is on
          <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        </label>
      </header>
      <ol className={s.visits}>
        {FITTINGS.map((fitting, i) => {
          const visit = countBack(date, fitting.before);
          return (
            <li key={fitting.before} style={{ "--i": i } as CSSProperties}>
              <p>{fitting.when}</p>
              <p className={s.date}>
                {visit ? visit.day : "Pick a date"}
                {visit && <small>{visit.weekday}</small>}
              </p>
              <h3>{fitting.title}</h3>
              <p>{fitting.text}</p>
            </li>
          );
        })}
      </ol>
      <p className={s.after}>
        {day && `Then ${day.weekday}, ${day.day}. `}
        Hem from £95, bodice from £70, bustle £35. Less than twelve weeks left? Ring us and we will
        tell you honestly what fits in.
      </p>
    </section>
  );
}
