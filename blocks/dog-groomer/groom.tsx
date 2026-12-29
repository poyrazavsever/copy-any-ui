"use client";

import type { CSSProperties } from "react";
import s from "./dog-groomer.module.css";
import { COATS, clock, SIZES, spell, stepsFor } from "./salon";
import { useSalon } from "./state";

const NINE = 540;

/** The morning of one dog, every bar drawn to the same scale. */
export function Groom() {
  const { coat, size, minutes } = useSalon();
  const steps = stepsFor(size, coat);
  const coatName = COATS.find((item) => item.id === coat)?.name.toLowerCase();
  let at = NINE;

  return (
    <section className={s.groom} id="groom" aria-labelledby="groom-title">
      <div className={s.groomHead}>
        <h2 id="groom-title">In at nine, home by {clock(NINE + minutes)}</h2>
        <p>
          A full groom for a {SIZES[size].name.toLowerCase()} dog with a {coatName} coat takes{" "}
          {spell(minutes)}. One groomer does all of it.
        </p>
      </div>
      <ol>
        {steps.map((step) => {
          const start = at;
          at += step.minutes;
          return (
            <li key={step.title} style={{ "--minutes": step.minutes } as CSSProperties}>
              <span className={s.time}>{clock(start)}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
              <span className={s.length}>
                <i aria-hidden="true" />
                <span>{step.minutes} min</span>
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
