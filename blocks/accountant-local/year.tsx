"use client";

import { type CSSProperties, useRef, useState } from "react";
import s from "./accountant-local.module.css";
import { useAnswers } from "./answers";
import { ASK, DRAFT, dateOf, dayOf, MONTHS, share, YEAR } from "./books";

/** The whole year as one strip: sideways on wide screens, downwards on phones. */
export function Year() {
  const { answers } = useAnswers();
  const [due, setDue] = useState(YEAR[0].due[1]);
  const steps = useRef<HTMLDivElement>(null);
  const picked = YEAR.find((row) => row.due.includes(due)) ?? YEAR[0];

  return (
    <section className={s.year} id="year" aria-labelledby="year-title">
      <div className={s.yearHead}>
        <h2 id="year-title">Your year, with the dates in it</h2>
        <p>
          These dates are an example. Your dates come from your tax office, and we write them in
          when you join. Yellow is the three weeks when we get it done.
        </p>
      </div>

      <div className={s.strip}>
        <div className={s.months} aria-hidden="true">
          {MONTHS.map((m, i) => (
            <span key={m} style={{ "--a": `${share(dayOf(i, 0))}%` } as CSSProperties}>
              {m}
            </span>
          ))}
        </div>
        {YEAR.map((row) => (
          <div className={s.lane} key={row.id}>
            <h3>{row.name}</h3>
            <div className={s.track}>
              {row.due.map((day) => (
                <button
                  type="button"
                  key={day}
                  aria-pressed={due === day}
                  aria-label={`${row.name}, ${dateOf(day)}`}
                  style={
                    { "--a": `${share(day - ASK)}%`, "--b": `${share(ASK)}%` } as CSSProperties
                  }
                  onClick={() => {
                    setDue(day);
                    steps.current?.scrollIntoView({ block: "nearest" });
                  }}
                >
                  {dateOf(day)}
                </button>
              ))}
            </div>
          </div>
        ))}
        <div className={s.lane} data-off={answers.staff === 0}>
          <h3>Payslips</h3>
          <div className={s.track}>
            <p className={s.srOnly}>
              {answers.staff ? "On the 28th of every month" : "None, there is no staff to pay"}
            </p>
            {MONTHS.map((m, i) => (
              <i key={m} style={{ "--a": `${share(dayOf(i, 28))}%` } as CSSProperties} />
            ))}
          </div>
        </div>
      </div>

      <div className={s.steps} ref={steps} aria-live="polite">
        <h3>
          Example: a {picked.what} due on {dateOf(due)}
        </h3>
        <ol>
          <li>
            <b>{dateOf(due - ASK)}</b> We write and ask for the last papers.
          </li>
          <li>
            <b>{dateOf(due - DRAFT)}</b> You read our draft and say yes, or ask.
          </li>
          <li>
            <b>{dateOf(due)}</b> The last day. We aim to be done before it.
          </li>
        </ol>
      </div>
    </section>
  );
}
