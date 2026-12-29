"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { Stepper, useShop } from "./bag";
import s from "./greengrocer-season.module.css";
import { BIKE, BIKE_FREE, type Day, daysFor, pounds, timesFor, type Way } from "./shop";

type Done = { name: string; way: Way; day: Day; time: string; total: number };

export function Order() {
  const { lines, total, clear } = useShop();
  const [way, setWay] = useState<Way>("pickup");
  const [day, setDay] = useState<Day>("Friday");
  const [time, setTime] = useState(timesFor("pickup", "Friday")[0]);
  const [done, setDone] = useState<Done | null>(null);
  const thanks = useRef<HTMLDivElement>(null);

  const ride = way === "bike" && total < BIKE_FREE ? BIKE : 0;
  const sum = total + ride;

  const plan = (nextWay: Way, nextDay: Day) => {
    const d = daysFor(nextWay).includes(nextDay) ? nextDay : "Saturday";
    const times = timesFor(nextWay, d);
    setWay(nextWay);
    setDay(d);
    setTime((t) => (times.includes(t) ? t : times[0]));
  };

  useEffect(() => {
    if (done) thanks.current?.focus();
  }, [done]);

  // Filling the bag again brings the form back.
  useEffect(() => {
    if (lines.length) setDone(null);
  }, [lines.length]);

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!lines.length) return;
    const name = String(new FormData(e.currentTarget).get("name")).trim();
    clear();
    setDone({ name, way, day, time, total: sum });
  };

  return (
    <section className={s.order} id="order" aria-labelledby="order-title">
      <div>
        <h2 id="order-title">Your bag</h2>
        {lines.length ? (
          <>
            <ul className={s.lines}>
              {lines.map((l) => (
                <li key={l.id}>
                  <span>{l.name}</span>
                  <Stepper line={l} />
                  <b>{pounds(l.qty * l.step)}</b>
                </li>
              ))}
            </ul>
            <dl className={s.sums}>
              {way === "bike" ? (
                <div>
                  <dt>By bike</dt>
                  <dd>{ride ? pounds(ride) : "Free"}</dd>
                </div>
              ) : null}
              <div>
                <dt>Total</dt>
                <dd>{pounds(sum)}</dd>
              </div>
            </dl>
          </>
        ) : (
          <p className={s.empty}>
            Nothing in it yet. <a href="#top">Go to the crates</a> or{" "}
            <a href="#box">take a fruit box</a>.
          </p>
        )}
      </div>

      {done ? (
        <div className={s.thanks} ref={thanks} tabIndex={-1} role="status">
          <h3>Thank you, {done.name}</h3>
          <p>
            {done.way === "bike" ? "The bike comes" : "Your bag is ready"} on {done.day},{" "}
            {done.time}. Pay {pounds(done.total)}{" "}
            {done.way === "bike" ? "at the door" : "at the counter"}, by card or cash.
          </p>
          <button type="button" className={s.button} onClick={() => setDone(null)}>
            Start a new bag
          </button>
        </div>
      ) : (
        <form className={s.form} onSubmit={send}>
          <fieldset className={s.ways}>
            <legend>How do you want it?</legend>
            <label>
              <input
                type="radio"
                name="way"
                checked={way === "pickup"}
                onChange={() => plan("pickup", day)}
              />
              <span>
                <b>Pick it up</b>5 Damson Steps, free
              </span>
            </label>
            <label>
              <input
                type="radio"
                name="way"
                checked={way === "bike"}
                onChange={() => plan("bike", day)}
              />
              <span>
                <b>By bike</b>
                {pounds(BIKE)}, free from £{BIKE_FREE / 100}
              </span>
            </label>
          </fieldset>
          <div className={s.pair}>
            <label>
              Day
              <select
                className={s.field}
                value={day}
                onChange={(e) => plan(way, e.target.value as Day)}
              >
                {daysFor(way).map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </label>
            <label>
              Time
              <select className={s.field} value={time} onChange={(e) => setTime(e.target.value)}>
                {timesFor(way, day).map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
          </div>
          <div className={s.pair}>
            <label>
              Name
              <input
                className={s.field}
                name="name"
                required
                pattern=".*\S.*"
                autoComplete="name"
              />
            </label>
            <label>
              Phone
              <input
                className={s.field}
                name="phone"
                type="tel"
                required
                pattern="[0-9 +]{7,}"
                autoComplete="tel"
              />
            </label>
          </div>
          {way === "bike" ? (
            <label>
              Street and door, within two miles of the shop
              <input
                className={s.field}
                name="street"
                required
                pattern=".*\S.*"
                autoComplete="street-address"
              />
            </label>
          ) : null}
          <button type="submit" className={s.button} disabled={!lines.length}>
            {lines.length ? `Order for ${day}` : "Your bag is empty"}
            {lines.length ? <b>{pounds(sum)}</b> : null}
          </button>
          <p>You pay when you get it. If a crate runs out, we ring you first.</p>
        </form>
      )}
    </section>
  );
}
