"use client";

import { type CSSProperties, type FormEvent, useState } from "react";
import { days, gone, pounds, SEATS, tastings } from "./shop";
import s from "./tea-house.module.css";
import { teaById, teaColour } from "./teas";

const seats = Array.from({ length: SEATS }, (_, i) => i + 1);

/** The table from above. A cup with tea in it belongs to somebody, an empty one can be yours. */
export function Tastings() {
  const [day, setDay] = useState(days[1].id);
  const [which, setWhich] = useState(1);
  const [mine, setMine] = useState<number[]>([1, 2]);
  const [booked, setBooked] = useState("");
  const tasting = tastings[which];
  const taken = gone[day][which];
  const held = mine.filter((n) => !taken.includes(n));
  const when = days.find((d) => d.id === day)?.long ?? "";
  const total = held.length * tasting.price;
  const pours = tasting.pours.map(teaById);

  const change = (go: () => void) => {
    go();
    setBooked("");
  };
  const book = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const name = String(new FormData(e.currentTarget).get("name")).trim();
    setBooked(name || "you");
  };

  return (
    <section className={s.tastings} id="tastings" aria-labelledby="tastings-title">
      <div className={s.tastingsWords}>
        <h2 id="tastings-title">Eight cups, one table, an hour</h2>
        <p className={s.hint}>Pick a day and a tasting, then your cup. The empty ones are free.</p>
        <fieldset className={s.choices}>
          <legend className={s.hidden}>Tasting</legend>
          {tastings.map((t, i) => (
            <label key={t.id}>
              <input
                type="radio"
                name="tasting"
                checked={i === which}
                onChange={() => change(() => setWhich(i))}
              />
              <span className={s.choice}>
                <b>{t.name}</b>
                <span>{t.text}</span>
                <span className={s.at}>{t.time}</span>
                <span className={s.price}>{pounds(t.price)}</span>
              </span>
            </label>
          ))}
        </fieldset>
      </div>

      <form className={s.table} onSubmit={book}>
        <fieldset className={s.days}>
          <legend>May 2027</legend>
          <div>
            {days.map((d) => (
              <label key={d.id}>
                <input
                  type="radio"
                  name="day"
                  aria-label={d.long}
                  checked={d.id === day}
                  onChange={() => change(() => setDay(d.id))}
                />
                <span aria-hidden="true">
                  {d.short} <b>{d.id}</b>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className={s.board}>
          <legend className={s.hidden}>Your seats at the table</legend>
          {seats.map((n) => {
            const full = taken.includes(n);
            const on = held.includes(n);
            return (
              <button
                key={n}
                type="button"
                className={s.seat}
                disabled={full}
                aria-pressed={on}
                aria-label={`Seat ${n}${full ? ", taken" : ""}`}
                onClick={() =>
                  change(() => setMine(on ? held.filter((m) => m !== n) : [...held, n]))
                }
                style={{ "--tea": teaColour(pours[n % pours.length], 0.9) } as CSSProperties}
              >
                <i aria-hidden="true" />
              </button>
            );
          })}
          <div className={s.pots} aria-hidden="true">
            {pours.map((t) => (
              <svg key={t.id} viewBox="0 0 120 80" aria-hidden="true">
                <path
                  d="M84 34L112 24L114 32L86 48Z"
                  fill="#fff"
                  stroke="#a9c2b6"
                  strokeWidth="1.500"
                />
                <circle cx="54" cy="40" r="36" fill="#fff" stroke="#a9c2b6" strokeWidth="1.500" />
                <circle cx="54" cy="40" r="26" fill={teaColour(t, 0.9)} />
                <path
                  d="M4 32Q12 40 4 48L20 46V34Z"
                  fill="#fff"
                  stroke="#a9c2b6"
                  strokeWidth="1.500"
                />
              </svg>
            ))}
          </div>
        </fieldset>
        {booked ? (
          <p className={s.booked} role="status">
            <b>
              See you on {when}, {booked}.
            </b>{" "}
            {held.length === 1 ? "One cup" : `${held.length} cups`} at {tasting.time}. You pay{" "}
            {pounds(total)} at the table.
          </p>
        ) : (
          <div className={s.bookRow}>
            <label>
              Name
              <input name="name" type="text" autoComplete="name" required placeholder="Ines" />
            </label>
            <label>
              Email
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="you@post.example"
              />
            </label>
            <button type="submit" className={s.button} disabled={!held.length}>
              {held.length
                ? `Book ${held.length} ${held.length === 1 ? "seat" : "seats"}, ${pounds(total)}`
                : "Pick a cup first"}
            </button>
          </div>
        )}
      </form>
    </section>
  );
}
