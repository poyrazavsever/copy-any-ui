"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { pounds } from "./rota";
import s from "./saas-shifts.module.css";

const PLACE = 24;

function Stepper({
  label,
  value,
  min,
  max,
  set,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  set: (n: number) => void;
}) {
  return (
    <fieldset className={s.stepper} aria-label={label}>
      <button
        type="button"
        aria-label={`Fewer ${label}`}
        disabled={value <= min}
        onClick={() => set(value - 1)}
      >
        <Minus size={22} aria-hidden="true" />
      </button>
      <output>{value}</output>
      <button
        type="button"
        aria-label={`More ${label}`}
        disabled={value >= max}
        onClick={() => set(value + 1)}
      >
        <Plus size={22} aria-hidden="true" />
      </button>
    </fieldset>
  );
}

export function Price() {
  const [places, setPlaces] = useState(1);
  const [people, setPeople] = useState(5);
  const [yearly, setYearly] = useState(false);
  const month = places * PLACE;
  const total = yearly ? month * 10 : month;
  const each = month / people;

  return (
    <section className={s.price} id="price" aria-labelledby="price-title">
      <h2 id="price-title">You pay for the place, not for the people in it</h2>
      <div className={s.sum2}>
        <div className={s.sentence}>
          <div>
            We have
            <Stepper
              label="places"
              value={places}
              min={1}
              max={9}
              set={(n) => {
                setPlaces(n);
                setPeople(Math.max(people, n));
              }}
            />
            {places === 1 ? "place" : "places"}
          </div>
          <div>
            and
            <Stepper label="people" value={people} min={places} max={99} set={setPeople} />
            {people === 1 ? "person" : "people"}.
          </div>
          <fieldset className={s.pay}>
            <legend className={s.hidden}>How to pay</legend>
            <label>
              <input type="radio" name="pay" checked={!yearly} onChange={() => setYearly(false)} />
              Monthly
            </label>
            <label>
              <input type="radio" name="pay" checked={yearly} onChange={() => setYearly(true)} />
              Yearly, two months free
            </label>
          </fieldset>
        </div>
        <div className={s.total} aria-live="polite">
          <p className={s.figure}>
            {pounds(total)}
            <span>a {yearly ? "year" : "month"}, plus VAT</span>
          </p>
          <p>
            {yearly
              ? `That is ${pounds(month * 2)} less than paying month by month. `
              : `That is £${each.toFixed(2)} a person. `}
            Hire ten more for the summer and it is still {pounds(total)}.
          </p>
        </div>
      </div>
      <p className={s.included}>
        Rota, swaps, time clock, printing and the hours file for payroll are all in it. There is no
        bigger plan.
      </p>
    </section>
  );
}
