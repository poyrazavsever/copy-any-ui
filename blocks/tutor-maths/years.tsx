"use client";

import type { CSSProperties } from "react";
import { usePupil } from "./pupil-context";
import s from "./tutor-maths.module.css";

export const YEARS = [
  {
    year: 7,
    title: "Settling in",
    text: "We mend what primary school left open: fractions, times tables, numbers below zero.",
  },
  {
    year: 8,
    title: "Letters arrive",
    text: "Brackets, simple equations and straight line graphs, slowly enough to make sense.",
  },
  {
    year: 9,
    title: "It speeds up",
    text: "Pythagoras, standard form and the first trigonometry, before GCSE work begins.",
  },
  {
    year: 10,
    title: "GCSE, first half",
    text: "Quadratics, similar shapes, probability trees. We keep a list of what is shaky.",
  },
  {
    year: 11,
    title: "GCSE year",
    text: "One exam question at a time, then whole past papers against the clock.",
  },
  {
    year: 12,
    title: "The jump to A level",
    text: "Differentiation, logarithms and proof. Mostly, though, it is quicker algebra.",
  },
  {
    year: 13,
    title: "A level year",
    text: "Integration, vectors, mechanics and statistics, with full papers from February.",
  },
];

const TOPICS = [
  { name: "Numbers and fractions", from: 7, to: 11 },
  { name: "Ratio and percentages", from: 7, to: 11 },
  { name: "Shapes and angles", from: 7, to: 11 },
  { name: "Equations and graphs", from: 7, to: 13 },
  { name: "Averages and probability", from: 7, to: 13 },
  { name: "Trigonometry", from: 9, to: 13 },
  { name: "Calculus", from: 12, to: 13 },
  { name: "Forces and motion", from: 12, to: 13 },
];

export function Years() {
  const { year, setYear } = usePupil();
  const now = YEARS.find((y) => y.year === year) ?? YEARS[0];
  return (
    <section className={s.years} id="years" aria-labelledby="years-title">
      <div className={s.yearsTop}>
        <h2 id="years-title">Which year is your child in?</h2>
        <div className={s.yearNow} aria-live="polite">
          <h3>{now.title}</h3>
          <p>{now.text}</p>
        </div>
      </div>
      <div className={s.chart} style={{ "--at": year - 7 } as CSSProperties}>
        <span className={s.column} aria-hidden="true" />
        <fieldset>
          <legend className={s.hidden}>School year</legend>
          {YEARS.map((y) => (
            <label key={y.year}>
              <input
                type="radio"
                name="year"
                value={y.year}
                checked={y.year === year}
                onChange={() => setYear(y.year)}
              />
              <span className={s.hidden}>Year </span>
              {y.year}
              <small>
                age {y.year + 4}
                <span className={s.wideOnly}> to {y.year + 5}</span>
              </small>
            </label>
          ))}
        </fieldset>
        <ul>
          {TOPICS.map(({ name, from, to }) => {
            const on = year >= from && year <= to;
            return (
              <li
                key={name}
                data-on={on || undefined}
                style={{ gridColumn: `${from - 6} / ${to - 5}` }}
              >
                {name}
                <span className={s.hidden}>
                  , year {from} to {to}
                  {on ? ", taught in the picked year" : ""}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
