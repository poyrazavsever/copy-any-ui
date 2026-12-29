"use client";

import { type CSSProperties, type FormEvent, useRef, useState } from "react";
import s from "./scooter-rental.module.css";
import {
  BANDS,
  clock,
  EXTRAS,
  feet,
  fit,
  type Kind,
  LAST_BACK,
  MAX_HOURS,
  OPEN,
  quote,
  type Rider,
  SHORTEST,
  TALLEST,
  WHEELS,
} from "./shop";
import { BOOKING_TITLE, MOST_RIDERS, useTrip } from "./trip";

const MONTHS = ["May", "June", "July", "August"];
const FIRST_MONTH = 5;

/** "2030-07-12" becomes "12 July", or nothing when we are closed for the season. */
function season(date: string) {
  const [, month, day] = date.split("-").map(Number);
  const name = MONTHS[month - FIRST_MONTH];
  return name ? `${day}\u00a0${name}` : undefined;
}

function RiderRow({ rider, n, alone }: { rider: Rider; n: number; alone: boolean }) {
  const { change, remove } = useTrip();
  const f = fit(rider.kind, rider.height);
  const bands = BANDS[rider.kind];
  const id = `rider-${rider.id}`;
  return (
    <li className={s.rider}>
      <div className={s.riderTop}>
        <h4>Rider {n}</h4>
        <label>
          <span className={s.hidden}>Wheels for rider {n}</span>
          <select
            value={rider.kind}
            onChange={(e) => change(rider.id, { kind: e.target.value as Kind })}
          >
            {WHEELS.map((w) => (
              <option key={w.kind} value={w.kind}>
                {w.name}
              </option>
            ))}
          </select>
        </label>
        {!alone && (
          <button type="button" onClick={() => remove(rider.id)} aria-label={`Remove rider ${n}`}>
            Remove
          </button>
        )}
      </div>
      <div className={s.height}>
        <label htmlFor={id}>
          Height{" "}
          <b>
            {rider.height} cm <small>{feet(rider.height)}</small>
          </b>
        </label>
        <input
          id={id}
          type="range"
          min={SHORTEST}
          max={TALLEST}
          value={rider.height}
          aria-valuetext={`${rider.height} centimetres, ${f.note}`}
          style={{ "--fill": (rider.height - SHORTEST) / (TALLEST - SHORTEST) } as CSSProperties}
          onChange={(e) => change(rider.id, { height: Number(e.target.value) })}
        />
        <div className={s.bands} aria-hidden="true">
          {bands.map((b, i) => (
            <span
              key={b.from}
              data-on={b.size === f.size}
              style={{ flexGrow: (bands[i + 1]?.from ?? TALLEST) - b.from }}
            >
              {b.size}
            </span>
          ))}
        </div>
        <p data-bad={!f.ok}>{f.note}.</p>
      </div>
    </li>
  );
}

export function Booking() {
  const { riders, extras, toggle, hours, setHours, start, setStart, add } = useTrip();
  const [date, setDate] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const bill = useRef<HTMLElement>(null);
  const q = quote(riders, extras, hours);
  const day = season(date);
  const starts = Array.from(
    { length: (LAST_BACK - hours * 60 - OPEN) / 30 + 1 },
    (_, i) => OPEN + i * 30,
  );

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!day) {
      setError("We are open from 1 May to 31 August. Pick a day in the season.");
      return;
    }
    if (!q.ok) {
      setError(
        "E-bikes and scooters need a rider of 155 cm or more. Put the shorter one on a bike.",
      );
      return;
    }
    setError("");
    setDone(`${name.trim()}, your wheels are ready at ${clock(start)} on ${day}.`);
    requestAnimationFrame(() => {
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      bill.current?.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
    });
  };

  return (
    <section className={s.booking} id="book" aria-labelledby={BOOKING_TITLE}>
      <h2 id={BOOKING_TITLE} tabIndex={-1}>
        Tell us how tall you are
      </h2>
      <p className={s.bookLead}>
        We set the saddle before you arrive. Pay at the counter, cancel free until you roll out.
      </p>
      <form onSubmit={submit} onChange={() => setDone("")}>
        <div className={s.fields}>
          <div className={s.when}>
            <label>
              Day
              <input
                type="date"
                required
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setError("");
                }}
              />
            </label>
            <label>
              From
              <select value={start} onChange={(e) => setStart(Number(e.target.value))}>
                {starts.map((m) => (
                  <option key={m} value={m}>
                    {clock(m)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              For
              <select value={hours} onChange={(e) => setHours(Number(e.target.value))}>
                {Array.from({ length: MAX_HOURS }, (_, i) => i + 1).map((h) => (
                  <option key={h} value={h}>
                    {h} {h === 1 ? "hour" : "hours"}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <h3 className={s.hidden}>Riders</h3>
          <ol className={s.riders}>
            {riders.map((r, i) => (
              <RiderRow key={r.id} rider={r} n={i + 1} alone={riders.length === 1} />
            ))}
          </ol>
          {riders.length < MOST_RIDERS ? (
            <button
              className={s.addRider}
              type="button"
              onClick={() => {
                add();
                setDone("");
              }}
            >
              Add a rider
            </button>
          ) : (
            <p className={s.full}>More than six? Ring us and we will put the bikes aside.</p>
          )}

          <fieldset className={s.extras}>
            <legend>For children who do not pedal yet</legend>
            {EXTRAS.map((e) => (
              <label key={e.id}>
                <input
                  type="checkbox"
                  checked={extras.includes(e.id)}
                  onChange={() => toggle(e.id)}
                />
                <b>{e.name}</b>
                <span>{e.who}</span>
                <strong>£{e.price}</strong>
              </label>
            ))}
          </fieldset>
        </div>

        <aside className={s.bill} ref={bill} aria-label="Your booking">
          <p className={s.billWhen}>
            {day ?? "Your day"}, {clock(start)} to {clock(start + hours * 60)}
          </p>
          <ul>
            {q.lines.map((l) => (
              <li key={l.id}>
                <span>
                  {l.name}, {l.ok ? l.size : "no size"}
                </span>
                <span>£{l.cost}</span>
              </li>
            ))}
            {q.added.map((e) => (
              <li key={e.id}>
                <span>{e.name}</span>
                <span>£{e.price}</span>
              </li>
            ))}
            {q.set && (
              <li>
                <span>Family set</span>
                <span>−£{q.saving}</span>
              </li>
            )}
            <li>
              <span>Helmets and locks</span>
              <span>£0</span>
            </li>
          </ul>
          <p className={s.total}>
            <span>To pay</span>
            <b>£{q.total}</b>
          </p>
          <p className={s.deposit}>Plus £{q.deposit} held on a card, released when you return.</p>
          {done ? (
            <p className={s.done} role="status">
              <b>See you on the slipway</b>
              <span>{done}</span>
            </p>
          ) : (
            <>
              <label>
                Name
                <input
                  type="text"
                  autoComplete="name"
                  required
                  pattern=".*\S.*"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
              <label>
                Mobile
                <input type="tel" autoComplete="tel" required />
              </label>
              <p className={s.error} role="alert">
                {error}
              </p>
              <button className={s.button} type="submit">
                Hold my wheels
              </button>
            </>
          )}
        </aside>
      </form>
    </section>
  );
}
