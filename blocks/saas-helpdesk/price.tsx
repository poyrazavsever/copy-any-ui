"use client";

import { type CSSProperties, useState } from "react";
import { FIRST, FULL, LATER, monthly } from "./data";
import s from "./saas-helpdesk.module.css";

const MOST = 30;

export function Price() {
  const [people, setPeople] = useState(4);
  const later = Math.max(people - FIRST, 0);
  const sum = later ? `${FIRST} at £${FULL} and ${later} at £${LATER}` : `${people} at £${FULL}`;
  const noun = people === 1 ? "person" : "people";

  return (
    <section className={s.price} id="price" aria-labelledby="price-title">
      <h2 id="price-title">You pay for people, not for post</h2>
      <p className={s.total}>
        <strong>£{monthly(people)}</strong>
        <span>
          a month, plus VAT
          <br />
          {sum}
        </span>
      </p>
      <label className={s.slider}>
        <span>
          <b>{people}</b> {noun} answering
        </span>
        <input
          type="range"
          min={1}
          max={MOST}
          value={people}
          aria-valuetext={`${people} ${noun}, £${monthly(people)} a month`}
          style={{ "--part": (people - 1) / (MOST - 1) } as CSSProperties}
          onChange={(e) => setPeople(Number(e.target.value))}
        />
        <span className={s.ends} aria-hidden="true">
          <span>1</span>
          <span>{MOST}</span>
        </span>
      </label>
      <p className={s.terms}>
        Everything on this page is included, with as many conversations as you get. From the
        eleventh person on, each new one costs £{LATER}. The first 21 days are free and we do not
        ask for a card.
      </p>
    </section>
  );
}
