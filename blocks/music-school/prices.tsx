"use client";

import { type CSSProperties, useState } from "react";
import s from "./music-school.module.css";
import { cost, discount, lengths, pounds, TERM, YEAR } from "./school";

const all = Array.from({ length: YEAR }, (_, i) => i + 1);

/** The display face draws its pound sign with a very long bar, so the sign comes from the body font. */
const Big = ({ pence }: { pence: number }) => (
  <>
    <i className={s.pound}>£</i>
    {pounds(pence).slice(1)}
  </>
);

export function Prices() {
  const [minutes, setMinutes] = useState(45);
  const [lessons, setLessons] = useState(TERM);
  const c = cost(minutes, lessons);
  const off = discount(lessons);
  const plural = lessons === 1 ? "lesson" : "lessons";
  return (
    <section className={s.prices} id="prices" aria-labelledby="prices-title">
      <div className={s.priceTop}>
        <h2 id="prices-title">Longer holes, longer lessons</h2>
        <fieldset className={s.lengths}>
          <legend className={s.srOnly}>Length of a lesson</legend>
          {lengths.map((l) => (
            <label key={l.minutes}>
              <input
                type="radio"
                name="length"
                checked={minutes === l.minutes}
                onChange={() => setMinutes(l.minutes)}
              />
              <span>
                <b>{l.minutes} minutes</b>
                {l.fits}
                <em>
                  <Big pence={l.pence} />
                </em>
              </span>
            </label>
          ))}
        </fieldset>
      </div>

      <div className={s.punchCard} style={{ "--long": minutes / 60 } as CSSProperties}>
        <div className={s.punches} aria-hidden="true">
          {all.map((n) => (
            <i key={n} data-on={n <= lessons || undefined} />
          ))}
        </div>
        <div className={s.marks} aria-hidden="true">
          <span style={{ "--n": 1 } as CSSProperties}>1</span>
          <span style={{ "--n": TERM } as CSSProperties}>12, a term</span>
          <span style={{ "--n": YEAR } as CSSProperties}>36, a year</span>
        </div>
        <input
          type="range"
          min={1}
          max={YEAR}
          value={lessons}
          aria-label="Number of lessons"
          aria-valuetext={`${lessons} ${plural}, ${pounds(c.total)}`}
          onChange={(e) => setLessons(Number(e.target.value))}
        />
      </div>

      <div className={s.sum}>
        <p>
          <b>{lessons}</b> {plural} of {minutes} minutes
        </p>
        <p className={s.saving}>
          {off
            ? `${off}% off ${pounds(c.full)}, which saves you ${pounds(c.saved)}`
            : `From ${TERM} lessons it is 10% less, for a year 15%`}
        </p>
        <output className={s.total}>
          <Big pence={c.total} />
        </output>
      </div>
    </section>
  );
}
