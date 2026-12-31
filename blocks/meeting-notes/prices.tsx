"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { cost, plans, saving } from "./data";
import s from "./meeting-notes.module.css";

export function Prices() {
  const [yearly, setYearly] = useState(true);
  const [people, setPeople] = useState(6);
  return (
    <section className={s.prices} id="prices" aria-labelledby="prices-title">
      <div className={s.pricesHead}>
        <h2 id="prices-title">Pay for people, not for minutes</h2>
        <div className={s.controls}>
          <fieldset className={s.period}>
            <legend className={s.hiddenText}>Pay by</legend>
            <button type="button" aria-pressed={!yearly} onClick={() => setYearly(false)}>
              Month
            </button>
            <button type="button" aria-pressed={yearly} onClick={() => setYearly(true)}>
              Year
            </button>
          </fieldset>
          <fieldset className={s.people}>
            <legend className={s.hiddenText}>Number of people</legend>
            <button
              type="button"
              aria-label="One person fewer"
              disabled={people === 1}
              onClick={() => setPeople((n) => Math.max(1, n - 1))}
            >
              <Minus size={18} />
            </button>
            <output>
              {people} {people === 1 ? "person" : "people"}
            </output>
            <button
              type="button"
              aria-label="One person more"
              disabled={people === 50}
              onClick={() => setPeople((n) => Math.min(50, n + 1))}
            >
              <Plus size={18} />
            </button>
          </fieldset>
        </div>
      </div>
      <ul className={s.plans}>
        {plans.map((plan) => {
          const free = plan.month === 0;
          const sum = cost(plan, people, yearly);
          return (
            <li key={plan.id}>
              <h3>{plan.name}</h3>
              <p>{plan.about}</p>
              <p className={s.each}>
                <b>£{yearly ? (plan.year / 12).toFixed(plan.year % 12 ? 2 : 0) : plan.month}</b>
                <span>{free ? "for one person" : "a person, a month"}</span>
              </p>
              <p className={s.sum}>
                {free ? (
                  <b>Free, no card needed</b>
                ) : (
                  <>
                    <b>
                      £{sum.toLocaleString("en-GB")} a {yearly ? "year" : "month"}
                    </b>
                    <span>
                      {yearly
                        ? `£${saving(plan, people).toLocaleString("en-GB")} less than by month`
                        : `for ${people} ${people === 1 ? "person" : "people"}, stop any month`}
                    </span>
                  </>
                )}
              </p>
            </li>
          );
        })}
      </ul>
      <p className={s.small}>Prices are without VAT. A year costs the same as ten months.</p>
    </section>
  );
}
