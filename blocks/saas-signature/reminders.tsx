"use client";

import { useState } from "react";
import { DAYS, reminderDays } from "./data";
import s from "./saas-signature.module.css";

const WORDS = ["No reminder", "One reminder", "Two reminders", "Three reminders"];
const LONG: Record<string, string> = {
  Tue: "Tuesday",
  Wed: "Wednesday",
  Thu: "Thursday",
  Fri: "Friday",
  Sat: "Saturday",
  Sun: "Sunday",
  Mon: "Monday",
};

export function Reminders() {
  const [every, setEvery] = useState(3);
  const [signedOn, setSignedOn] = useState(7);
  const planned = reminderDays(every);
  const sent = planned.filter((d) => d <= signedOn).length;
  const rest = planned.length - sent;
  const day = DAYS[signedOn];

  return (
    <section className={s.reminders} id="reminders" aria-labelledby="reminders-title">
      <h2 id="reminders-title">It asks again, politely</h2>
      <div className={s.remindersHead}>
        <p>Choose how often, then tap the day they sign. After that, nobody hears from us.</p>
        <fieldset className={s.switch}>
          <legend>Remind every</legend>
          {[2, 3, 5].map((n) => (
            <button key={n} type="button" aria-pressed={every === n} onClick={() => setEvery(n)}>
              {n} days
            </button>
          ))}
        </fieldset>
      </div>
      <ol className={s.days}>
        {DAYS.map((d) => {
          const reminder = planned.includes(d.index);
          const isSigned = d.index === signedOn;
          const off = d.index > signedOn;
          const note = isSigned
            ? "Signed"
            : d.index === 0
              ? "Sent"
              : reminder
                ? off
                  ? "Skipped"
                  : "Reminder"
                : "";
          return (
            <li key={d.date}>
              <button
                type="button"
                aria-pressed={isSigned}
                aria-label={`They sign on ${LONG[d.weekday]} ${d.date} April${note ? `. ${note}` : ""}`}
                data-kind={isSigned ? "signed" : reminder && !off ? "reminder" : undefined}
                data-off={off || undefined}
                onClick={() => setSignedOn(d.index)}
              >
                <span>{d.weekday}</span>
                <b>{d.date}</b>
                <i>{note}</i>
              </button>
            </li>
          );
        })}
      </ol>
      <div className={s.remindersFoot}>
        <p aria-live="polite">
          <b>
            {sent < WORDS.length ? WORDS[sent] : `${sent} reminders`}, then signed on{" "}
            {LONG[day.weekday]} {day.date} April.
          </b>{" "}
          {rest ? `The other ${rest === 1 ? "one was" : `${rest} were`} never sent.` : ""} Reminders
          leave at 9:00. One that falls on a Sunday waits until Monday.
        </p>
        <blockquote>
          Good morning. The work order from Solveig Aune is still waiting for you. It is one page.
          If something in it is wrong, just answer this email.
        </blockquote>
      </div>
    </section>
  );
}
