"use client";

import { type CSSProperties, type FormEvent, useEffect, useRef, useState } from "react";
import {
  clock,
  dayName,
  dishes,
  end,
  month,
  priceOf,
  runs,
  stops,
  total,
  weekdays,
} from "./journey";
import { Moth } from "./moth";
import s from "./night-train.module.css";
import { useTrip } from "./trip";

export function Booking() {
  const trip = useTrip();
  const [name, setName] = useState("");
  const [booked, setBooked] = useState(false);
  const done = useRef<HTMLHeadingElement>(null);
  const from = stops.find((p) => p.id === trip.from) ?? stops[0];
  const meals = dishes.filter((d) => trip.dishes[d.id]);
  const mealSum = meals.reduce((n, d) => n + d.price * (trip.dishes[d.id] ?? 0), 0);
  const ready = trip.berths.length > 0;

  useEffect(() => {
    if (booked) done.current?.focus({ preventScroll: true });
  }, [booked]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    /* Connect your own booking here; the whole order is in `trip`. */
    if (ready) setBooked(true);
  };

  return (
    <section className={s.booking} id="book" aria-labelledby="book-title">
      <h2 id="book-title" ref={done} tabIndex={-1}>
        {booked ? `See you on ${dayName(trip.day).replace(/^\w+ /, "")}` : "Which night?"}
      </h2>

      <form onSubmit={submit} className={s.form} inert={booked} data-off={booked}>
        <fieldset className={s.calendar}>
          <legend>
            {month.name} {month.year}
          </legend>
          {weekdays.map((d) => (
            <span key={d} aria-hidden="true">
              {d}
            </span>
          ))}
          {Array.from({ length: month.days }, (_, i) => i + 1).map((d) => (
            <label
              key={d}
              style={d === 1 ? ({ gridColumnStart: month.first + 1 } as CSSProperties) : undefined}
              data-off={!runs(d)}
            >
              <input
                type="radio"
                name="day"
                checked={trip.day === d}
                disabled={!runs(d)}
                aria-label={dayName(d) + (runs(d) ? "" : ", no train")}
                onChange={() => trip.set({ day: d })}
              />
              <span>{d}</span>
            </label>
          ))}
        </fieldset>
        <div className={s.fields}>
          <label>
            Name on the ticket
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              required
              maxLength={40}
            />
          </label>
          <label>
            Email
            <input type="email" autoComplete="email" required />
          </label>
        </div>
        <button type="submit" className={s.button} disabled={!ready}>
          {ready ? `Book for €${total(trip)}` : "Choose a berth first"}
        </button>
      </form>

      <div className={s.ticket} data-booked={booked}>
        <div className={s.stub}>
          <Moth />
          <p>
            <b>{clock(from.at)}</b>
            {from.name}
          </p>
          <p>
            <b>{clock(end.at)}</b>
            {end.name}
          </p>
        </div>
        <dl>
          <div>
            <dt>Night of</dt>
            <dd>{dayName(trip.day)}</dd>
          </div>
          {name.trim() && (
            <div>
              <dt>Name</dt>
              <dd>{name.trim()}</dd>
            </div>
          )}
          {trip.berths.map((b) => (
            <div key={b}>
              <dt>Berth {b.toUpperCase()}</dt>
              <dd>€{priceOf(b)}</dd>
            </div>
          ))}
          {!ready && (
            <div>
              <dt>Berth</dt>
              <dd>
                <a href="#berths">Choose one</a>
              </dd>
            </div>
          )}
          {mealSum > 0 && (
            <div>
              <dt>Dinner car</dt>
              <dd>€{mealSum}</dd>
            </div>
          )}
          <div className={s.total}>
            <dt>Total</dt>
            <dd>€{total(trip)}</dd>
          </div>
        </dl>
      </div>
      {booked && (
        <p className={s.after} role="status">
          Doors open thirty minutes before the train leaves {from.name}.{" "}
          <button type="button" onClick={() => setBooked(false)}>
            Change something
          </button>
        </p>
      )}
    </section>
  );
}
