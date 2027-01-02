"use client";

import { Minus, Plus } from "lucide-react";
import { type FormEvent, useState } from "react";
import s from "./wine-bar.module.css";

const week = [
  { day: "Monday", from: 0, to: 0 },
  { day: "Tuesday", from: 16, to: 23 },
  { day: "Wednesday", from: 16, to: 23 },
  { day: "Thursday", from: 16, to: 23 },
  { day: "Friday", from: 14, to: 24 },
  { day: "Saturday", from: 14, to: 24 },
  { day: "Sunday", from: 14, to: 20 },
];
const MOST = 8;
const clock = (h: number) => `${String(Math.floor(h)).padStart(2, "0")}:${h % 1 ? "30" : "00"}`;

/** Picking a day in the opening hours is the first step of the booking. */
export function Book() {
  const [day, setDay] = useState("Friday");
  const [time, setTime] = useState("19:00");
  const [people, setPeople] = useState(2);
  const [name, setName] = useState("");
  const [sent, setSent] = useState("");
  const open = week.find((w) => w.day === day) ?? week[4];
  // The last table starts two hours before we close.
  const times = Array.from({ length: (open.to - open.from - 2) * 2 + 1 }, (_, i) =>
    clock(open.from + i / 2),
  );
  const at = times.includes(time) ? time : times[times.length - 1];

  const send = (e: FormEvent) => {
    e.preventDefault();
    setSent(`${name.trim()}, your table for ${people} is set for ${day} at ${at}.`);
  };
  const edit = (run: () => void) => {
    setSent("");
    run();
  };

  return (
    <section className={s.book} id="book" aria-labelledby="wb-book">
      <h2 id="wb-book">Which evening is yours?</h2>
      <fieldset className={s.week}>
        <legend className={s.hidden}>Opening hours. Choose a day</legend>
        {week.map((w) => (
          <label key={w.day}>
            <input
              type="radio"
              className={s.hidden}
              name="wb-day"
              disabled={!w.to}
              checked={w.day === day}
              onChange={() => edit(() => setDay(w.day))}
            />
            <span>
              {w.day}
              <small>{w.to ? `${clock(w.from)} to ${clock(w.to)}` : "Closed"}</small>
            </span>
          </label>
        ))}
      </fieldset>
      <form className={s.form} onSubmit={send}>
        <div className={s.field}>
          <span id="wb-people">People</span>
          <div className={s.stepper}>
            <button
              type="button"
              aria-label="One person fewer"
              disabled={people === 1}
              onClick={() => edit(() => setPeople(people - 1))}
            >
              <Minus aria-hidden="true" />
            </button>
            <output aria-labelledby="wb-people">{people}</output>
            <button
              type="button"
              aria-label="One person more"
              disabled={people === MOST}
              onClick={() => edit(() => setPeople(people + 1))}
            >
              <Plus aria-hidden="true" />
            </button>
          </div>
        </div>
        <label className={s.field}>
          Time
          <select value={at} onChange={(e) => edit(() => setTime(e.target.value))}>
            {times.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label className={s.field}>
          Name
          <input
            required
            pattern=".*\S.*"
            autoComplete="name"
            value={name}
            onChange={(e) => edit(() => setName(e.target.value))}
          />
        </label>
        <label className={s.field}>
          Email
          <input type="email" required autoComplete="email" onChange={() => setSent("")} />
        </label>
        <button type="submit" className={s.button}>
          Book {day} at {at}
        </button>
        <p role="status">
          {sent || "We keep the table for fifteen minutes. More than eight of you? Please ring."}
        </p>
      </form>
    </section>
  );
}
