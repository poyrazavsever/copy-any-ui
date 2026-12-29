"use client";

import { type FormEvent, useRef, useState } from "react";
import { usePupil } from "./pupil-context";
import s from "./tutor-maths.module.css";
import { YEARS } from "./years";

const WEEK = [
  { day: "Monday", hours: ["16:00", "17:00", "18:00", "19:00"], free: ["17:00", "19:00"] },
  { day: "Tuesday", hours: ["16:00", "17:00", "18:00", "19:00"], free: ["18:00"] },
  { day: "Wednesday", hours: ["16:00", "17:00", "18:00", "19:00"], free: ["16:00", "19:00"] },
  { day: "Thursday", hours: ["16:00", "17:00", "18:00", "19:00"], free: ["16:00"] },
  { day: "Friday", hours: ["16:00", "17:00", "18:00", "19:00"], free: ["16:00", "17:00"] },
  { day: "Saturday", hours: ["09:00", "10:00", "11:00", "12:00"], free: ["10:00"] },
];
const FREE = WEEK.reduce((sum, d) => sum + d.free.length, 0);

export function Slots() {
  const { year, setYear } = usePupil();
  const [slot, setSlot] = useState("");
  const [needsSlot, setNeedsSlot] = useState(false);
  const [sent, setSent] = useState<{ name: string; email: string; where: string } | null>(null);
  const done = useRef<HTMLHeadingElement>(null);

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!slot) {
      setNeedsSlot(true);
      return;
    }
    const data = new FormData(e.currentTarget);
    setSent({
      name: String(data.get("name")).trim(),
      email: String(data.get("email")).trim(),
      where: String(data.get("where")),
    });
    requestAnimationFrame(() => done.current?.focus());
  };

  return (
    <section className={s.slots} id="slots" aria-labelledby="slots-title">
      <div className={s.slotsTop}>
        <h2 id="slots-title">{FREE} hours are free</h2>
        <p>
          The hour you pick is yours every week, for as long as you need it. If the first lesson
          does not fit, we stop there.
        </p>
      </div>

      <div className={s.week}>
        {WEEK.map(({ day, hours, free }) => (
          <fieldset key={day} disabled={!!sent}>
            <legend>
              <abbr title={day}>
                {day.slice(0, 3)}
                <span>{day.slice(3)}</span>
              </abbr>
            </legend>
            {hours.map((hour) => {
              const id = `${day} ${hour}`;
              return free.includes(hour) ? (
                <button
                  key={hour}
                  type="button"
                  aria-pressed={slot === id}
                  aria-label={id}
                  onClick={() => {
                    setSlot(slot === id ? "" : id);
                    setNeedsSlot(false);
                  }}
                >
                  {hour}
                </button>
              ) : (
                <span key={hour} className={s.taken}>
                  {hour}
                  <span className={s.hidden}> taken</span>
                </span>
              );
            })}
          </fieldset>
        ))}
      </div>

      {sent ? (
        <div className={s.sent}>
          <h3 ref={done} tabIndex={-1}>
            Thank you, {sent.name}. {slot} is held for you.
          </h3>
          <p>
            I will write to {sent.email} by tomorrow evening to fix the first lesson, {sent.where},
            for year {year}.
          </p>
          <button type="button" className={s.quiet} onClick={() => setSent(null)}>
            Change something
          </button>
        </div>
      ) : (
        <form className={s.form} onSubmit={send}>
          <label>
            School year
            <select value={year} onChange={(e) => setYear(Number(e.target.value))}>
              {YEARS.map((y) => (
                <option key={y.year} value={y.year}>
                  Year {y.year}
                </option>
              ))}
            </select>
          </label>
          <label>
            Lessons
            <select name="where" defaultValue="at your home">
              <option value="at your home">At our home</option>
              <option value="online">Online</option>
            </select>
          </label>
          <label>
            Your name
            <input name="name" autoComplete="name" required pattern=".*\S.*" />
          </label>
          <label>
            Email
            <input name="email" type="email" autoComplete="email" required />
          </label>
          <button type="submit" className={s.button}>
            {slot ? `Ask for ${slot}` : "Ask for an hour"}
          </button>
          <p role="status">{needsSlot ? "Pick one of the green hours first." : ""}</p>
        </form>
      )}
    </section>
  );
}
