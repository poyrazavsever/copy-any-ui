"use client";

import { type CSSProperties, useState } from "react";
import { daysBetween, invoiceNo, LATE, type Late, longDate, pounds, TODAY } from "./data";
import s from "./saas-invoices.module.css";

const lateBy = (l: Late) => daysBetween(l.due, TODAY);
const LONGEST = Math.max(...LATE.map(lateBy));
const OPEN = LATE.reduce((sum, l) => sum + l.total, 0);

export function LatePayers() {
  const [picked, setPicked] = useState(31);
  const [queued, setQueued] = useState<number[]>([]);
  const now = LATE.find((l) => l.no === picked) ?? (LATE[0] as Late);
  const waiting = queued.includes(now.no);

  return (
    <section className={s.late} id="late" aria-labelledby="late-title">
      <div className={s.lateHead}>
        <h2 id="late-title">Who is late, and what to say</h2>
        <p>
          <b>{pounds(OPEN)}</b> overdue on {longDate(TODAY)}
        </p>
      </div>
      <div className={s.lateBody}>
        <fieldset className={s.bars}>
          <legend className={s.hidden}>Pick a client to read the reminder</legend>
          {LATE.map((l) => (
            <label key={l.no}>
              <input
                type="radio"
                name="late-client"
                checked={l.no === picked}
                onChange={() => setPicked(l.no)}
              />
              <span className={s.barName}>
                <b>{l.client}</b>
                <span>{pounds(l.total)}</span>
              </span>
              <span className={s.barTrack}>
                <span
                  className={s.bar}
                  style={{ "--part": lateBy(l) / LONGEST } as CSSProperties}
                />
                <span className={s.barDays}>{lateBy(l)} days</span>
              </span>
            </label>
          ))}
        </fieldset>

        <article className={s.letter} aria-live="polite">
          <h3>{now.subject}</h3>
          <p>{now.hello}</p>
          <p>
            Invoice {invoiceNo(now.no)} for {pounds(now.total)} was due on {longDate(now.due)} and
            is {lateBy(now)} days late. {now.ask}
          </p>
          <p>{now.bye}</p>
          <div className={s.letterEnd}>
            <button
              type="button"
              className={waiting ? s.quiet : s.solid}
              onClick={() =>
                setQueued((q) => (waiting ? q.filter((n) => n !== now.no) : [...q, now.no]))
              }
            >
              {waiting ? "Take it back" : "Send this reminder"}
            </button>
            <p>{waiting ? "Goes out tomorrow at 9:00." : "Nothing goes out until you press."}</p>
          </div>
        </article>
      </div>
    </section>
  );
}
