"use client";

import { type FormEvent, useState } from "react";
import { bill, dateName, hallPrice, MONTHS, pounds, SATURDAYS, YEAR } from "./seating";
import { useWedding } from "./wedding";
import s from "./wedding-venue.module.css";

const FREE = SATURDAYS.filter((d) => !d.taken).length;

export function Saturdays() {
  const { date, setDate, guests, extras } = useWedding();
  const [held, setHeld] = useState<string | null>(null);
  const { total } = bill(guests, extras, date.month);

  function hold(event: FormEvent) {
    event.preventDefault();
    setHeld(date.id);
  }

  return (
    <section className={s.saturdays} id="saturdays" aria-labelledby="wv-saturdays">
      <div className={s.head}>
        <h2 id="wv-saturdays">Saturdays in {YEAR}</h2>
        <p>
          {FREE} of {SATURDAYS.length} are still free. The rest are struck through. In winter the
          barn belongs to the sheep.
        </p>
      </div>

      <div className={s.season}>
        {MONTHS.map((name, i) => (
          <fieldset key={name}>
            <legend>{name}</legend>
            <p>{pounds(hallPrice(i + 4))}</p>
            <div>
              {SATURDAYS.filter((d) => d.month === i + 4).map((d) => (
                <label key={d.id} data-taken={d.taken || undefined}>
                  <input
                    type="radio"
                    name="wv-saturday"
                    disabled={d.taken}
                    checked={date.id === d.id}
                    aria-label={`Saturday ${dateName(d)}, ${d.taken ? "taken" : "free"}`}
                    onChange={() => setDate(d)}
                  />
                  <span aria-hidden="true">{d.day}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </div>

      <form className={s.hold} onSubmit={hold}>
        <p aria-live="polite">
          {held === date.id ? (
            <>
              <b>{dateName(date)} is held for you.</b> We will write today, and keep it for fourteen
              days while you think.
            </>
          ) : (
            <>
              <b>Saturday {dateName(date)}</b> with {guests} guests comes to {pounds(total)}. Hold
              it for fourteen days, free.
            </>
          )}
        </p>
        {held === date.id ? (
          <button type="button" className={s.quiet} onClick={() => setHeld(null)}>
            Let it go
          </button>
        ) : (
          <>
            <label>
              <span>Your email</span>
              <input type="email" name="email" autoComplete="email" required />
            </label>
            <button type="submit">Hold {dateName(date)}</button>
          </>
        )}
      </form>
    </section>
  );
}
