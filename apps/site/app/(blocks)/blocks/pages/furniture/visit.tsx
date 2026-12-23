"use client";

import { type FormEvent, useState } from "react";
import s from "./furniture.module.css";

const places = [
  { id: "porto", city: "Porto", street: "Rua do Almada 214", hours: "Tue to Sat, 10 to 19" },
  { id: "lisbon", city: "Lisbon", street: "Rua da Boavista 67", hours: "Wed to Sun, 11 to 20" },
] as const;
const times = ["11:00", "13:30", "16:00", "18:00"];

export function Visit() {
  const [place, setPlace] = useState<(typeof places)[number]>(places[0]);
  const [time, setTime] = useState(times[2]);
  const [name, setName] = useState("");
  const [sent, setSent] = useState(false);

  const book = (e: FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <section id="visit" className={s.visit} aria-labelledby="visit-title">
      <div className={`${s.wrap} ${s.visitGrid}`}>
        <div>
          <h2 id="visit-title">
            Nap on it
            <br />
            before you buy it
          </h2>
          <p>
            Book half an hour in one of our two showrooms. We draw the curtain, make you a coffee,
            and leave you alone with the armchair.
          </p>
        </div>
        {sent ? (
          <div className={s.sent} role="status">
            <h3>See you Saturday, {name}.</h3>
            <p>
              {time} at {place.street}, {place.city}. Shoes off is fine.
            </p>
            <button type="button" className={s.pill} onClick={() => setSent(false)}>
              Change the time
            </button>
          </div>
        ) : (
          <form className={s.form} onSubmit={book}>
            <fieldset className={s.places}>
              <legend>Showroom</legend>
              {places.map((p) => (
                <label key={p.id}>
                  <input
                    type="radio"
                    name="place"
                    checked={place.id === p.id}
                    onChange={() => setPlace(p)}
                  />
                  <strong>{p.city}</strong>
                  <span>{p.street}</span>
                  <span>{p.hours}</span>
                </label>
              ))}
            </fieldset>
            <fieldset className={s.times}>
              <legend>This Saturday at</legend>
              {times.map((t) => (
                <label key={t}>
                  <input
                    type="radio"
                    name="time"
                    checked={time === t}
                    onChange={() => setTime(t)}
                  />
                  {t}
                </label>
              ))}
            </fieldset>
            <div className={s.last}>
              <label htmlFor="visit-name">First name</label>
              <input
                id="visit-name"
                required
                autoComplete="given-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <button type="submit" className={s.pill}>
                Book the armchair
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
