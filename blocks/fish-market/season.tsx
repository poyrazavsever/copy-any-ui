"use client";

import { useState } from "react";
import { FishArt } from "./art";
import s from "./fish-market.module.css";
import { FISH, MONTHS, TODAY_MONTH, TOWNS, WEEK, WORDS } from "./shop";

const SAY: Record<string, string> = { b: "best", s: "in the shop", "-": "not sold" };

const list = (names: string[]) =>
  names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
const capital = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

export function Season() {
  const [month, setMonth] = useState(TODAY_MONTH);
  const best = FISH.filter((f) => f.season[month] === "b").map((f) => f.name.toLowerCase());
  const also = FISH.filter((f) => f.season[month] === "s").map((f) => f.name.toLowerCase());
  const answer =
    best.length === FISH.length
      ? "all seven at their best."
      : best.length
        ? `${WORDS[best.length]} of seven at ${best.length === 1 ? "its" : "their"} best.`
        : "a quiet month.";
  const detail =
    best.length === FISH.length
      ? "The only month we can say that. Come hungry."
      : [
          best.length && `Buy ${list(best)}.`,
          also.length &&
            `${capital(list(also))} ${also.length === 1 ? "is" : "are"} in the shop too.`,
          !best.length && !also.length && "Ask what the boats have. It will not be one of these.",
        ]
          .filter(Boolean)
          .join(" ");

  return (
    <section className={s.season} id="season" aria-labelledby="season-title">
      <h2 id="season-title">When we buy what</h2>
      <p className={s.answer} aria-live="polite">
        <b>
          {MONTHS[month]}, {answer}
        </b>
        <span>{detail}</span>
      </p>
      <fieldset className={s.months}>
        <legend className={s.srOnly}>Month</legend>
        {MONTHS.map((m, i) => (
          <label key={m}>
            <input
              type="radio"
              name="fm-month"
              aria-label={m}
              checked={i === month}
              onChange={() => setMonth(i)}
            />
            <span>{m.slice(0, 3)}</span>
          </label>
        ))}
      </fieldset>
      <table className={s.year}>
        <caption className={s.srOnly}>The seven fish by month</caption>
        <thead>
          <tr>
            <th scope="col">
              <span className={s.srOnly}>Fish</span>
            </th>
            {MONTHS.map((m, i) => (
              <th key={m} scope="col" data-on={i === month || undefined}>
                <span aria-hidden="true">{m[0]}</span>
                <span className={s.srOnly}>{m}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {FISH.map((f) => (
            <tr key={f.id}>
              <th scope="row">
                <FishArt id={f.id} />
                {f.name}
              </th>
              {MONTHS.map((m, i) => (
                <td key={m} data-on={i === month || undefined}>
                  <span className={s.bar} data-is={f.season[i]}>
                    <span className={s.srOnly}>{SAY[f.season[i]]}</span>
                  </span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className={s.key}>
        <span>
          <i data-is="b" /> At its best
        </span>
        <span>
          <i data-is="s" /> In the shop
        </span>
        <span>No bar: we leave it in the sea. Bass is closed in February and March.</span>
      </p>
    </section>
  );
}

export function Restaurants() {
  const [at, setAt] = useState(1);
  const town = TOWNS[at];
  return (
    <section className={s.trade} id="restaurants" aria-labelledby="trade-title">
      <h2 id="trade-title">For restaurants</h2>
      <fieldset className={s.towns}>
        <legend>Where is your kitchen?</legend>
        {TOWNS.map((t, i) => (
          <label key={t.name}>
            <input type="radio" name="fm-town" checked={i === at} onChange={() => setAt(i)} />
            <span>{t.name}</span>
          </label>
        ))}
      </fieldset>
      <ul className={s.week} aria-label={`Delivery days for ${town.name}`}>
        {WEEK.map((d, i) => (
          <li key={d} data-on={town.days.includes(i) || undefined}>
            <span>{d}</span>
            <span>{town.days.includes(i) ? `by ${town.by}` : "no van"}</span>
          </li>
        ))}
      </ul>
      <p className={s.terms}>
        Order by 18:00 the evening before, from £60. The van is free. Ring{" "}
        <a href="tel:+441632960652">01632 960652</a> after 6:30 and we tell you what is on the quay.
      </p>
    </section>
  );
}
