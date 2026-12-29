"use client";

import { useState } from "react";
import s from "./florist-weekly.module.css";

const months = [
  {
    name: "January",
    say: "The first tulips come from under glass. They last longest in a cool room.",
  },
  { name: "February", say: "Pussy willow comes in from the hedges, still in its grey fur." },
  { name: "March", say: "Ranunculus starts. Small heads at first, fuller every week." },
  { name: "April", say: "Last call for narcissus. Tulips are at their best." },
  { name: "May", say: "Everything overlaps. Peonies arrive towards the end of the month." },
  { name: "June", say: "The longest list of the year, and the best smelling one." },
  { name: "July", say: "Sweet peas by the armful. The more you cut, the more they flower." },
  { name: "August", say: "Dahlias take over and stay until the first frost." },
  { name: "September", say: "Sunflowers finish, nerines begin." },
  { name: "October", say: "Dahlias until the frost says stop. Then chrysanthemums." },
  {
    name: "November",
    say: "A short list with a long life. Chrysanthemums often stand for two weeks.",
  },
  { name: "December", say: "Amaryllis on tall hollow stems, and scented narcissus." },
];

/** Months a flower is cut in Britain, under glass or outside. 1 is January. */
const flowers: [string, number[]][] = [
  ["Tulip", [1, 2, 3, 4, 5]],
  ["Narcissus", [11, 12, 1, 2, 3, 4]],
  ["Anemone", [10, 11, 12, 1, 2, 3, 4, 5]],
  ["Hellebore", [1, 2, 3]],
  ["Pussy willow", [2, 3]],
  ["Ranunculus", [3, 4, 5, 6]],
  ["Allium", [5, 6]],
  ["Peony", [5, 6]],
  ["Stock", [5, 6, 7, 8, 9]],
  ["Ox-eye daisy", [5, 6, 7]],
  ["Sweet pea", [6, 7, 8]],
  ["Delphinium", [6, 7, 8]],
  ["Cornflower", [6, 7, 8]],
  ["Sunflower", [7, 8, 9]],
  ["Dahlia", [7, 8, 9, 10]],
  ["Nerine", [9, 10, 11]],
  ["Chrysanthemum", [9, 10, 11, 12]],
  ["Amaryllis", [11, 12, 1, 2]],
];

export function Season() {
  const [month, setMonth] = useState(4);
  return (
    <section className={s.season} id="season" aria-labelledby="fw-season-title">
      <div className={s.seasonHead}>
        <h2 id="fw-season-title">In season in {months[month].name}</h2>
        <p aria-live="polite">{months[month].say}</p>
      </div>
      <fieldset className={s.months}>
        <legend className={s.hidden}>Month</legend>
        {months.map((m, i) => (
          <label key={m.name}>
            <input
              type="radio"
              name="fw-month"
              className={s.hidden}
              aria-label={m.name}
              checked={month === i}
              onChange={() => setMonth(i)}
            />
            <span aria-hidden="true">{m.name.slice(0, 3)}</span>
          </label>
        ))}
      </fieldset>
      <ul className={s.names}>
        {flowers.map(([name, when]) => {
          const now = when.includes(month + 1);
          return (
            <li key={name} data-now={now || undefined}>
              {name}
              <span className={s.hidden}>{now ? ", in season" : ", not now"}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
