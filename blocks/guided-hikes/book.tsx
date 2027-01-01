"use client";

import { Minus, Plus } from "lucide-react";
import { type FormEvent, useState } from "react";
import { useChoice } from "./choice";
import { GROUP, roughHours, WALKS } from "./data";
import s from "./guided-hikes.module.css";

const MOST = 4;
const SEATS = Array.from({ length: GROUP }, (_, i) => i);

export function Book() {
  const { walk, choose } = useChoice();
  const [picked, setPicked] = useState({ walk: walk.id, date: walk.dates[0].date });
  const [people, setPeople] = useState(2);
  const [held, setHeld] = useState<string | null>(null);

  // Another walk was chosen somewhere on the page: take its first date.
  if (picked.walk !== walk.id) {
    setPicked({ walk: walk.id, date: walk.dates[0].date });
    setHeld(null);
  }
  const outing = walk.dates.find((d) => d.date === picked.date) ?? walk.dates[0];
  const left = GROUP - outing.taken;
  const count = Math.min(people, left, MOST);

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setHeld(String(new FormData(e.currentTarget).get("name") ?? "").trim());
  };

  return (
    <section className={s.book} id="dates" aria-labelledby="book-title">
      <div className={s.bookHead}>
        <h2 id="book-title">Hold a place</h2>
        <label>
          Walk
          <select value={walk.id} onChange={(e) => choose(e.target.value)}>
            {WALKS.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <fieldset className={s.outings}>
        <legend className={s.hide}>Date</legend>
        {walk.dates.map((d) => {
          const on = d.date === outing.date;
          const free = GROUP - d.taken;
          return (
            <label key={d.date}>
              <input
                type="radio"
                name="outing"
                checked={on}
                onChange={() => {
                  setPicked({ walk: walk.id, date: d.date });
                  setHeld(null);
                }}
              />
              <b>{d.date}</b>
              <span className={s.seats} aria-hidden="true">
                {SEATS.map((i) => (
                  <i
                    key={i}
                    data-seat={i < d.taken ? "taken" : on && i < d.taken + count ? "mine" : "free"}
                  />
                ))}
              </span>
              <span className={s.left}>
                {free} {free === 1 ? "place" : "places"} left
              </span>
            </label>
          );
        })}
      </fieldset>

      {held === null ? (
        <form className={s.form} onSubmit={send}>
          <fieldset className={s.people}>
            <legend>People</legend>
            <button
              type="button"
              aria-label="One fewer"
              disabled={count <= 1}
              onClick={() => setPeople(count - 1)}
            >
              <Minus aria-hidden="true" />
            </button>
            <output>{count}</output>
            <button
              type="button"
              aria-label="One more"
              disabled={count >= Math.min(MOST, left)}
              onClick={() => setPeople(count + 1)}
            >
              <Plus aria-hidden="true" />
            </button>
          </fieldset>
          <label>
            Your name
            <input name="name" type="text" required autoComplete="name" />
          </label>
          <label>
            Email
            <input name="email" type="email" required autoComplete="email" />
          </label>
          <button type="submit" className={s.button}>
            Hold {count} for €{count * walk.euro}
          </button>
          <p>
            €{walk.euro} each. You pay on the day, at the meeting point. If the weather is wrong we
            move the date or let you go, no charge.
          </p>
        </form>
      ) : (
        <div className={s.held} role="status">
          <p>
            {held}, {count === 1 ? "one place is" : `${count} places are`} yours.
          </p>
          <p>
            {walk.name}, {outing.date}, about {roughHours(walk)} hours of walking. €
            {count * walk.euro} on the day.
          </p>
          <button type="button" onClick={() => setHeld(null)}>
            Change something
          </button>
        </div>
      )}
    </section>
  );
}
