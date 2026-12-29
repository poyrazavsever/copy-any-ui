"use client";

import { useState } from "react";
import s from "./saas-appointments.module.css";

/** Aylin's visit is the first one of the day in the hero: Friday 11 June, 9:00. */
const TIMES = [
  {
    id: "week",
    label: "A week before",
    sent: "Friday 4 June, 9:00",
    when: "next Friday",
    left: "7 days",
  },
  {
    id: "two",
    label: "Two days before",
    sent: "Wednesday 9 June, 9:00",
    when: "on Friday",
    left: "48 hours",
  },
  {
    id: "eve",
    label: "The evening before",
    sent: "Thursday 10 June, 18:00",
    when: "tomorrow",
    left: "15 hours",
  },
  {
    id: "day",
    label: "The same morning",
    sent: "Friday 11 June, 7:30",
    when: "today",
    left: "90 minutes",
  },
];

export function Reminders() {
  const [id, setId] = useState("two");
  const t = TIMES.find((x) => x.id === id) ?? TIMES[1];
  return (
    <section className={s.reminders} id="reminders" aria-labelledby="reminders-title">
      <h2 id="reminders-title">Remind them early enough to say no</h2>
      <blockquote aria-live="polite">
        Hello Aylin, see you <mark key={t.id}>{t.when}</mark> at 9:00 with Solveig. Can’t make it?
        Reply NO.
      </blockquote>
      <fieldset className={s.timing}>
        <legend className={s.hidden}>When the reminder is sent</legend>
        {TIMES.map((x) => (
          <label key={x.id}>
            <input
              type="radio"
              name="reminder"
              checked={x.id === id}
              onChange={() => setId(x.id)}
            />
            <span>{x.label}</span>
          </label>
        ))}
      </fieldset>
      <p>
        Sent {t.sent}. If Aylin says no straight away, you have <b>{t.left}</b> to fill the chair.
      </p>
    </section>
  );
}
