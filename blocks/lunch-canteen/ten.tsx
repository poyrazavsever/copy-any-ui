"use client";

import { useState } from "react";
import s from "./lunch-canteen.module.css";
import { Enamel } from "./plates";

const LUNCHES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const WORDS = ["", "one week", "two weeks", "three weeks", "four weeks", "five weeks"];
const FILLS = ["#d63a22", "#f1c232"];

export function Ten() {
  const [perWeek, setPerWeek] = useState(3);
  const [kept, setKept] = useState(false);
  const weeks = Math.ceil(10 / perWeek);

  return (
    <section className={s.ten} id="ten" aria-labelledby="ten-title">
      <div className={s.tenHead}>
        <h2 id="ten-title">Ten lunches for £85</h2>
        <p>
          Good for the main or the vegetarian plate, here or by bike. Ten mains bought one by one
          are £95. The card lasts six months and anybody in the office can use it.
        </p>
      </div>

      <ol className={s.tenRow} aria-label="Ten lunches, week by week">
        {LUNCHES.map((n) => {
          const week = Math.ceil(n / perWeek);
          const first = (n - 1) % perWeek === 0;
          return (
            <li key={n}>
              <svg viewBox="0 0 200 200" aria-hidden="true">
                <Enamel soup={FILLS[(week - 1) % 2]} />
              </svg>
              <span data-first={first}>
                <span className={s.hidden}>Lunch {n}, </span>Week {week}
              </span>
            </li>
          );
        })}
      </ol>

      <div className={s.tenFoot}>
        <fieldset className={s.per}>
          <legend>Days a week you eat with us</legend>
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n}>
              <input
                type="radio"
                name="per-week"
                checked={perWeek === n}
                onChange={() => setPerWeek(n)}
              />
              <span>{n}</span>
            </label>
          ))}
        </fieldset>
        <p aria-live="polite">Your card feeds you for {WORDS[weeks] ?? "ten weeks"}.</p>
        <button type="button" onClick={() => setKept(true)} disabled={kept}>
          {kept ? "Kept at the till" : "Keep a card for me"}
        </button>
        <p className={s.keptNote} aria-live="polite">
          {kept ? "Pay the £85 when you pick it up, any day until Friday." : ""}
        </p>
      </div>
    </section>
  );
}
