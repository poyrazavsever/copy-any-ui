"use client";

import { useState } from "react";
import s from "./aircon-install.module.css";
import { Stepper } from "./hero";
import { pounds, SERVICE, servicePrice } from "./sum";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
/** Months the unit usually runs, so its filters need a rinse. */
const RUNNING = new Set(["May", "June", "July", "August", "September"]);

const VISIT = [
  "Clean the coil, the fan and the outdoor unit",
  "Flush the drain so it cannot drip indoors",
  "Measure the air going in and coming out",
  "Check the wiring, the bracket and the pipes",
];

export function Service() {
  const [month, setMonth] = useState("April");
  const [units, setUnits] = useState(1);

  return (
    <section className={s.service} id="service" aria-labelledby="service-title">
      <h2 id="service-title">One visit a year. Pick the month.</h2>

      <div className={s.months} role="radiogroup" aria-label="Month of the yearly visit">
        {MONTHS.map((name) => (
          <label key={name}>
            <input
              type="radio"
              name="month"
              aria-label={name}
              checked={month === name}
              onChange={() => setMonth(name)}
            />
            <span>
              <b>{name.slice(0, 3)}</b>
              <i>{month === name ? "We visit" : RUNNING.has(name) ? "Filters" : ""}</i>
            </span>
          </label>
        ))}
      </div>

      <div className={s.plan}>
        <div className={s.planPrice}>
          <p className={s.yearly} aria-live="polite">
            {pounds(servicePrice(units))} <span>a year</span>
          </p>
          <div className={s.planUnits}>
            <Stepper
              value={units}
              min={1}
              max={5}
              onChange={setUnits}
              less="One unit fewer"
              more="One unit more"
            />
            <p>
              {units === 1 ? "indoor unit" : "indoor units"}
              <br />
              <span>
                {pounds(SERVICE.first)} the first, {pounds(SERVICE.further)} each further one
              </span>
            </p>
          </div>
        </div>
        <div>
          <h3>In {month}, we</h3>
          <ul>
            {VISIT.map((job) => (
              <li key={job}>{job}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3>In the warm months, you</h3>
          <p>
            Slide out the filters once a month, rinse them under the tap and let them dry. It takes
            five minutes, and a clogged filter costs you electricity.
          </p>
        </div>
      </div>
    </section>
  );
}
