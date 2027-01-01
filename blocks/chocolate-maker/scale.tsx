"use client";

import type { CSSProperties } from "react";
import s from "./chocolate-maker.module.css";
import { useChoice } from "./choice";
import { BAR_GRAMS, BARS } from "./data";
import { Closed } from "./drawing";

/** The line under the bars runs from 50 to 90 percent. */
const along = (cocoa: number) => (cocoa - 50) / 40;
const grams = (n: number) => n.toFixed(0);

export function Scale() {
  const { bar, choose } = useChoice();
  const cocoa = (BAR_GRAMS * bar.cocoa) / 100;
  return (
    <section className={s.scale} id="bars" aria-labelledby="bars-title">
      <h2 id="bars-title">From soft to serious</h2>
      <fieldset className={s.line}>
        <legend className={s.hide}>Bars by how much cocoa is in them</legend>
        {BARS.map((b) => (
          <label key={b.id} style={{ "--at": along(b.cocoa) } as CSSProperties}>
            <input
              type="radio"
              name="scale-bar"
              checked={b.id === bar.id}
              onChange={() => choose(b.id)}
              aria-label={`${b.cocoa} percent, ${b.from}`}
            />
            <Closed bar={b} />
          </label>
        ))}
      </fieldset>
      <div className={s.about} aria-live="polite">
        <h3>{bar.taste}</h3>
        <p>{bar.notes}</p>
        <p>
          In {BAR_GRAMS} g: {grams(cocoa)} g from the cocoa bean, {grams(BAR_GRAMS - cocoa)} g cane
          sugar. Nothing else.
        </p>
      </div>
    </section>
  );
}
