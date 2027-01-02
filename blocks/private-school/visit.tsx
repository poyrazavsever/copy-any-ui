"use client";

import { Minus, Plus } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { MORNINGS, TIMES } from "./data";
import s from "./private-school.module.css";

const MOST = 4;

export function Visit() {
  const [pick, setPick] = useState(0);
  const [time, setTime] = useState(0);
  const [people, setPeople] = useState(2);
  const [done, setDone] = useState<string | null>(null);
  const answer = useRef<HTMLHeadingElement>(null);
  const morning = MORNINGS[pick];

  useEffect(() => {
    if (done) answer.current?.focus();
  }, [done]);

  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setDone(String(new FormData(event.currentTarget).get("name")).trim());
  };

  return (
    <section className={s.visit} id="visit" aria-labelledby="visit-title">
      <div className={s.inner}>
        <h2 id="visit-title">Come and look</h2>
        {done ? (
          <div className={s.booked}>
            <h3 ref={answer} tabIndex={-1}>
              See you on {morning.weekday}, {done}
            </h3>
            <p>
              {morning.day} {morning.month} at {TIMES[time]}, for {people}{" "}
              {people === 1 ? "person" : "people"}. Ring the bell at 4 Orchard Steps. It takes an
              hour and a quarter, and there is tea at the end.
            </p>
            <button type="button" onClick={() => setDone(null)}>
              Change the booking
            </button>
          </div>
        ) : (
          <form onSubmit={send}>
            <fieldset className={s.dates}>
              <legend className={s.hidden}>Which morning</legend>
              {MORNINGS.map((m, n) => (
                <label key={m.id}>
                  <input
                    type="radio"
                    name="morning"
                    checked={n === pick}
                    onChange={() => setPick(n)}
                  />
                  <span>
                    <b>{m.day}</b>
                    <i>
                      {m.month}
                      <br />
                      {m.weekday}
                    </i>
                    <small>{m.text}</small>
                  </span>
                </label>
              ))}
            </fieldset>
            <div className={s.visitRow}>
              <fieldset className={s.times}>
                <legend>Start</legend>
                <div>
                  {TIMES.map((t, n) => (
                    <label key={t}>
                      <input
                        type="radio"
                        name="time"
                        checked={n === time}
                        onChange={() => setTime(n)}
                      />
                      <span>
                        {t} <small>{morning.places[n]} places</small>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <fieldset className={s.people}>
                <legend>People</legend>
                <div className={s.stepper}>
                  <button
                    type="button"
                    aria-label="One fewer"
                    disabled={people === 1}
                    onClick={() => setPeople(people - 1)}
                  >
                    <Minus size={18} aria-hidden="true" />
                  </button>
                  <output aria-label="People">{people}</output>
                  <button
                    type="button"
                    aria-label="One more"
                    disabled={people === MOST}
                    onClick={() => setPeople(people + 1)}
                  >
                    <Plus size={18} aria-hidden="true" />
                  </button>
                </div>
              </fieldset>
              <label className={s.field}>
                Your name
                <input name="name" autoComplete="name" required pattern=".*\S.*" />
              </label>
              <label className={s.field}>
                Email
                <input name="email" type="email" autoComplete="email" required />
              </label>
              <button type="submit" className={s.send}>
                Book {morning.day} {morning.month}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
