"use client";

import { useState } from "react";
import { FOOD } from "./data";
import s from "./private-school.module.css";

export function Food() {
  const [day, setDay] = useState(2);
  return (
    <section className={s.food} id="food" aria-labelledby="food-title">
      <div className={s.foodText}>
        <h2 id="food-title">Lunch this week</h2>
        <ol>
          {FOOD.map((f, n) => (
            <li key={f.day} data-on={n === day}>
              <button type="button" aria-pressed={n === day} onClick={() => setDay(n)}>
                {f.day}
              </button>
              {n === day && (
                <p>
                  {f.dish}. <span>{f.other}.</span>
                </p>
              )}
            </li>
          ))}
        </ol>
        <p className={s.foodNote}>
          Cooked here, paid for in the fee. Tell us about an allergy before the first day, and the
          kitchen will go through the week with you.
        </p>
      </div>
      <div className={s.plates}>
        {FOOD.map((f, n) => (
          // biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand
          <img
            key={f.day}
            src={f.src}
            alt={n === day ? f.alt : ""}
            aria-hidden={n !== day}
            data-on={n === day}
            width={1000}
            height={1000}
            loading="lazy"
          />
        ))}
      </div>
    </section>
  );
}
