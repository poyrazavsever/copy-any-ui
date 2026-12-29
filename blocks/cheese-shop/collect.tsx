"use client";

import { X } from "lucide-react";
import { useState } from "react";
import s from "./cheese-shop.module.css";
import { cheeseOf, pounds, priceOf, weight } from "./cheeses";
import { useShop } from "./shop";

export function BoardLink() {
  const { sum } = useShop();
  return (
    <a className={s.boardLink} href="#collect">
      Your board <b>{pounds(sum.pence)}</b>
    </a>
  );
}

const week = [
  { day: "Monday", from: 0, to: 0 },
  { day: "Tuesday", from: 9, to: 18 },
  { day: "Wednesday", from: 9, to: 18 },
  { day: "Thursday", from: 9, to: 18 },
  { day: "Friday", from: 9, to: 18 },
  { day: "Saturday", from: 8, to: 17 },
  { day: "Sunday", from: 10, to: 14 },
];

const clock = (h: number) => `${String(h).padStart(2, "0")}:00`;

/** The order and the opening hours are one thing: pick a day, see when we are here. */
export function Collect() {
  const { pieces, remove, sum } = useShop();
  const [day, setDay] = useState("Friday");
  const [sent, setSent] = useState<{ name: string; time: string; pence: number } | null>(null);
  const hours = week.find((w) => w.day === day) ?? week[4];
  const times = Array.from({ length: hours.to - hours.from }, (_, i) => clock(hours.from + i));

  return (
    <section className={s.collect} id="collect" aria-labelledby="cs-collect">
      <div className={s.slip}>
        <h2 id="cs-collect">Your board, wrapped and waiting</h2>
        {pieces.length ? (
          <ul>
            {pieces.map((p) => {
              const c = cheeseOf(p.cheese);
              return (
                <li key={p.key}>
                  <b>{c.name}</b>
                  <span>{weight(p.grams)}</span>
                  <span>{pounds(priceOf(c, p.grams))}</span>
                  <button
                    type="button"
                    aria-label={`Take ${c.name} off`}
                    onClick={() => remove(p.key)}
                  >
                    <X aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className={s.none}>
            Nothing on it yet. <a href="#top">Cut a piece</a> or let us{" "}
            <a href="#guests">build a board</a>.
          </p>
        )}
        <p className={s.sum}>
          <span>{weight(sum.grams)}</span>
          <b>{pounds(sum.pence)}</b>
        </p>
        <p>
          You pay at the counter. A hand cuts it, so the scales may say a few grams more or less.
        </p>
      </div>

      <form
        className={s.pick}
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          setSent({
            name: String(data.get("name")).trim(),
            time: String(data.get("time")),
            pence: sum.pence,
          });
        }}
      >
        <fieldset>
          <legend>When will you come?</legend>
          {week.map((w) => (
            <label key={w.day}>
              <input
                type="radio"
                name="day"
                value={w.day}
                disabled={!w.to}
                checked={day === w.day}
                onChange={() => {
                  setDay(w.day);
                  setSent(null);
                }}
              />
              <span>
                <b>{w.day}</b>
                <span>{w.to ? `${clock(w.from)} to ${clock(w.to)}` : "Closed"}</span>
              </span>
            </label>
          ))}
        </fieldset>
        {sent ? (
          <p className={s.sent} role="status">
            Thank you, {sent.name}. Your board is ready on {day} from {sent.time},{" "}
            {pounds(sent.pence)} to pay at the counter.
          </p>
        ) : (
          <div className={s.fields}>
            <label>
              Time
              <select name="time" key={day} defaultValue={times[2]}>
                {times.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label>
              Name
              <input name="name" autoComplete="name" required pattern=".*\S.*" />
            </label>
            <label>
              Phone
              <input name="phone" type="tel" autoComplete="tel" required />
            </label>
            <button type="submit" className={s.button} disabled={!pieces.length}>
              Keep it for me
            </button>
          </div>
        )}
      </form>
    </section>
  );
}
