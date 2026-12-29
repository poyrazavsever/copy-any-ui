"use client";

import { useState } from "react";
import s from "./scooter-rental.module.css";
import { PHONE, PHONE_HREF, STOPS, vanMinutes } from "./shop";

export function Help() {
  const [near, setNear] = useState(STOPS[2].name);
  const stop = STOPS.find((x) => x.name === near) ?? STOPS[0];
  return (
    <section className={s.help} id="help" aria-labelledby="help-title">
      <h2 id="help-title">Flat tyre? Stay where you are</h2>
      <a className={s.phone} href={PHONE_HREF}>
        {PHONE}
      </a>
      <div className={s.van}>
        <fieldset>
          <legend>Which stop are you nearest?</legend>
          <div>
            {STOPS.map((x) => (
              <label key={x.name}>
                <input
                  type="radio"
                  name="help-stop"
                  checked={x.name === near}
                  onChange={() => setNear(x.name)}
                />
                <span>{x.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <p aria-live="polite">
          <b>About {vanMinutes(stop.miles)} minutes</b>
          <span>
            for the van to reach {stop.name}. We mend it there or swap it. Free, unless it was a
            crash.
          </span>
        </p>
      </div>
    </section>
  );
}
