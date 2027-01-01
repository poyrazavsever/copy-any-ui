"use client";

import type { CSSProperties } from "react";
import { HONEYS, pounds, TOTAL_JARS } from "./data";
import s from "./honey-farm.module.css";
import { useShelf } from "./shelf";

const TALLEST = Math.max(...HONEYS.map((h) => h.jars));

/** Five columns of honey, as high as the month was good. */
export function Harvest() {
  const { month, setMonth, box, size, add } = useShelf();
  const full = box.length >= size;
  return (
    <section className={s.harvest} id="honeys" aria-labelledby="harvest-title">
      <div className={s.harvestHead}>
        <h2 id="harvest-title">
          Forty hives, <span>{TOTAL_JARS.toLocaleString("en-GB")}</span> jars
        </h2>
        <p>
          That was last year. Each column is a month, as tall as the jars we took off. Nothing is
          blended, so when a month is gone it is gone.
        </p>
      </div>
      <ol>
        {HONEYS.map((h, i) => (
          <li
            key={h.id}
            data-on={i === month}
            style={
              {
                "--tall": h.jars / TALLEST,
                "--light": h.light,
                "--base": h.base,
                "--deep": h.deep,
              } as CSSProperties
            }
          >
            <button
              type="button"
              className={s.column}
              aria-label={`Show ${h.month} in the big jar`}
              aria-pressed={i === month}
              onClick={() => setMonth(i)}
            >
              <span className={s.pour} />
            </button>
            <p className={s.jars}>{h.jars}</p>
            <h3>
              {h.month}, {h.name.toLowerCase()}
            </h3>
            <p>{h.flowers}.</p>
            <p>{h.taste}</p>
            <button
              type="button"
              className={s.add}
              disabled={full}
              onClick={() => add(i)}
              aria-label={`Put a jar of ${h.name} in the box, ${pounds(h.pence)}`}
            >
              {full ? "Box is full" : `Add a jar, ${pounds(h.pence)}`}
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
