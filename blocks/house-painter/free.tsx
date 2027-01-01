"use client";

import { type FormEvent, useState } from "react";
import { AREAS, WEEKS } from "./data";
import s from "./house-painter.module.css";
import { usePaint } from "./paint-pot";

export function Free() {
  const { walls } = usePaint();
  const [week, setWeek] = useState(WEEKS[1].from);
  const [sent, setSent] = useState<{ name: string; area: string } | null>(null);
  const picked = WEEKS.find((w) => w.from === week) ?? WEEKS[1];

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setSent({ name: String(f.get("name")).trim(), area: String(f.get("area")) });
  };

  return (
    <section className={s.free} id="free" aria-labelledby="free-title">
      <h2 id="free-title">Three weeks are free this spring</h2>
      <fieldset className={s.weeks}>
        <legend className={s.hide}>Week</legend>
        {WEEKS.map((w) => (
          <label key={w.from} data-taken={Boolean(w.note)}>
            <input
              type="radio"
              name="week"
              checked={week === w.from}
              disabled={Boolean(w.note)}
              onChange={() => {
                setWeek(w.from);
                setSent(null);
              }}
            />
            <b>{w.from}</b>
            <span>{w.note ?? "Free"}</span>
          </label>
        ))}
      </fieldset>

      {sent ? (
        <div className={s.sent} role="status">
          <h3>
            {sent.name}, I have pencilled you in for {picked.from}.
          </h3>
          <p>
            I ring you within two days to come and measure in {sent.area}. Nothing is fixed until
            you have seen the price in writing.
          </p>
          <button type="button" onClick={() => setSent(null)}>
            Change it
          </button>
        </div>
      ) : (
        <form className={s.ask} onSubmit={send}>
          <p>
            Monday {picked.from} to Thursday {picked.to}, in {walls.name}
          </p>
          <label>
            Name
            <input name="name" type="text" required autoComplete="name" />
          </label>
          <label>
            Phone
            <input name="phone" type="tel" required autoComplete="tel" />
          </label>
          <label>
            Where
            <select name="area">
              {AREAS.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </label>
          <button type="submit" className={s.button}>
            Ask for this week
          </button>
        </form>
      )}
    </section>
  );
}
