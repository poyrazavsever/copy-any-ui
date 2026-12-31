"use client";

import { type FormEvent, useState } from "react";
import s from "./e-bike.module.css";
import { sizeFor } from "./geometry";
import { useBike } from "./store";

const DAYS = ["Thursday", "Friday", "Saturday", "Sunday"];
const TIMES = ["10:00", "11:30", "14:00", "15:30"];

export function Ride() {
  const { height } = useBike();
  const [day, setDay] = useState(DAYS[2]);
  const [time, setTime] = useState(TIMES[1]);
  const [name, setName] = useState("");
  const [sent, setSent] = useState(false);

  function book(e: FormEvent) {
    e.preventDefault();
    setSent(true);
  }

  return (
    <section className={s.ride} id="ride" aria-labelledby="ride-title">
      <div>
        <h2 id="ride-title">Try it on our hill</h2>
        <p>
          Forty minutes, no charge. We set the saddle, you take the bike up Beacon Rise and see what
          we mean. Bring a helmet or borrow one.
        </p>
      </div>
      {sent ? (
        <div className={s.done} role="status">
          <h3>
            See you on {day} at {time}
            {name.trim() ? `, ${name.trim()}` : ""}.
          </h3>
          <p>
            A size {sizeFor(height)} will be waiting, saddle set for {height} cm.
          </p>
          <button type="button" className={s.plain} onClick={() => setSent(false)}>
            Change the time
          </button>
        </div>
      ) : (
        <form onSubmit={book}>
          <fieldset className={s.choice}>
            <legend>Day</legend>
            {DAYS.map((d) => (
              <label key={d}>
                <input type="radio" name="day" checked={day === d} onChange={() => setDay(d)} />
                <span>{d}</span>
              </label>
            ))}
          </fieldset>
          <fieldset className={s.choice}>
            <legend>Time</legend>
            {TIMES.map((t) => (
              <label key={t}>
                <input type="radio" name="time" checked={time === t} onChange={() => setTime(t)} />
                <span>{t}</span>
              </label>
            ))}
          </fieldset>
          <div className={s.fields}>
            <label>
              <span>Name</span>
              <input
                required
                autoComplete="given-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label>
              <span>Email</span>
              <input required type="email" autoComplete="email" />
            </label>
          </div>
          <button type="submit" className={s.button}>
            Book {day} at {time}
          </button>
        </form>
      )}
    </section>
  );
}
