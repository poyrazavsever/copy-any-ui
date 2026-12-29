"use client";

import type { CSSProperties } from "react";
import s from "./florist-weekly.module.css";
import { stops } from "./fridays";
import { useOrder } from "./order";

export function Round() {
  const { stop, setStop } = useOrder();
  const here = stops[stop];
  return (
    <section className={s.round} id="round" aria-labelledby="fw-round-title">
      <h2 id="fw-round-title" aria-live="polite">
        <span>{here.name},</span>{" "}
        <span>
          {here.from} to {here.to}
        </span>
      </h2>
      <fieldset style={{ "--stop": stop } as CSSProperties}>
        <legend>One van, six stops, all before noon. Which is yours?</legend>
        <div className={s.stops}>
          <i className={s.road} aria-hidden="true">
            <i />
          </i>
          {stops.map((x, i) => (
            <label key={x.name}>
              <input
                type="radio"
                name="fw-stop"
                className={s.hidden}
                checked={stop === i}
                onChange={() => setStop(i)}
              />
              <i aria-hidden="true" />
              <b>{x.name}</b>
              <span>
                {x.from} to {x.to}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className={s.shop}>
        <p>Live further out? Ring us. Up to twelve miles we often find a way.</p>
        <p>Or collect from the shop: 14 Weir Street, Cawsby. Tuesday to Saturday, 7:00 to 17:00.</p>
        <p>
          <a href="tel:+441632960733">01632 960733</a>
          <a href="mailto:hello@stengel.example">hello@stengel.example</a>
        </p>
      </div>
    </section>
  );
}
