"use client";

import { type CSSProperties, useState } from "react";
import { days, type Meeting, week } from "./data";
import s from "./meeting-notes.module.css";

const clock = (minutes: number) => {
  const t = 540 + minutes;
  return `${Math.floor(t / 60)}.${String(t % 60).padStart(2, "0")}`;
};
const many = (n: number, one: string) => `${n || "no"} ${one}${n === 1 ? "" : "s"}`;

const total = {
  minutes: week.reduce((a, m) => a + m.long, 0),
  tasks: week.reduce((a, m) => a + m.tasks, 0),
  decisions: week.reduce((a, m) => a + m.decisions, 0),
};

export function Week() {
  const [on, setOn] = useState<Meeting>(week[2] as Meeting);
  return (
    <section className={s.week} aria-labelledby="week-title">
      <div className={s.weekHead}>
        <h2 id="week-title">
          {week.length} meetings, {total.tasks} tasks, one place to look
        </h2>
        <p>
          A real sort of week for a small shop: {Math.floor(total.minutes / 60)} hours and{" "}
          {total.minutes % 60} minutes of talk. Pick a meeting to see what was left of it.
        </p>
      </div>
      <div className={s.days}>
        {days.map((day, d) => (
          <div className={s.day} key={day}>
            <h3>{day}</h3>
            <div className={s.hours}>
              {week
                .filter((m) => m.day === d)
                .map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={on.id === m.id}
                    onClick={() => setOn(m)}
                    style={{ "--from": m.from, "--long": m.long } as CSSProperties}
                  >
                    <b>{m.name}</b>
                    <span>{clock(m.from)}</span>
                  </button>
                ))}
            </div>
          </div>
        ))}
      </div>
      <p className={s.left} aria-live="polite" key={on.id}>
        <strong>{on.line}</strong>
        <span>
          {days[on.day]}, {clock(on.from)} to {clock(on.from + on.long)}. {many(on.tasks, "task")},{" "}
          {many(on.decisions, "decision")}.
        </span>
      </p>
    </section>
  );
}
