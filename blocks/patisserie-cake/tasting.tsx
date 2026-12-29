"use client";

import { type FormEvent, useState } from "react";
import { Wedge } from "./cake-drawing";
import { addDays, FILLINGS, type FillingId, isOpen, longDate, shortDate } from "./cakes";
import s from "./patisserie-cake.module.css";
import { useShop } from "./shop";

const BOX = 16;

/** The next three Fridays the shop is open, with at least two days to bake. */
function fridays(today: Date) {
  const list: Date[] = [];
  for (let day = addDays(today, 2); list.length < 3; day = addDays(day, 1)) {
    if (day.getDay() === 5 && isOpen(day)) list.push(day);
  }
  return list;
}

export function Tasting() {
  const { today } = useShop();
  const [boxes, setBoxes] = useState(1);
  const [pick, setPick] = useState(0);
  const [sent, setSent] = useState<string | null>(null);
  const days = today ? fridays(today) : [];

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const name = String(new FormData(e.currentTarget).get("name")).trim();
    setSent(
      `Thank you, ${name}. ${boxes === 1 ? "One box" : `${boxes} boxes`} will be waiting on ${longDate(days[pick])}, £${boxes * BOX} to pay at the counter.`,
    );
  };

  return (
    <section className={s.tasting} id="tasting" aria-labelledby="tasting-title">
      <header>
        <h2 id="tasting-title">Taste all four first</h2>
        <p>
          One slice of every filling in a box, £{BOX}. Order a cake of two tiers or more afterwards
          and we take the £{BOX} off its price.
        </p>
      </header>

      <ul className={s.tray}>
        {(Object.keys(FILLINGS) as FillingId[]).map((id) => (
          <li key={id}>
            <svg viewBox="-6 -146 172 152" aria-hidden="true">
              <Wedge
                x={4}
                y={4}
                z={0}
                r={150}
                heading={-20}
                frame={{ icing: "cream", filling: id, edge: "smooth", edgeIn: 1 }}
              />
            </svg>
            <b>{FILLINGS[id].name}</b>
          </li>
        ))}
      </ul>

      {sent ? (
        <p className={s.sent} role="status">
          {sent}
        </p>
      ) : (
        <form onSubmit={send}>
          <fieldset>
            <legend>Collect on</legend>
            {[0, 1, 2].map((i) => (
              <label key={i}>
                <input
                  type="radio"
                  name="friday"
                  checked={pick === i}
                  onChange={() => setPick(i)}
                />
                {days[i] ? shortDate(days[i]) : "Friday"}
              </label>
            ))}
          </fieldset>
          <label className={s.field}>
            Boxes
            <select value={boxes} onChange={(e) => setBoxes(Number(e.target.value))}>
              {[1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>
                  {`${n}, £${n * BOX}`}
                </option>
              ))}
            </select>
          </label>
          <label className={s.field}>
            Your name
            <input name="name" type="text" required autoComplete="name" pattern=".*\S.*" />
          </label>
          <button type="submit" className={s.button}>
            Keep me a box
          </button>
        </form>
      )}
    </section>
  );
}
