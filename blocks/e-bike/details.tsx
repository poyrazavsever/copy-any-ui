"use client";

import { useState } from "react";
import { Bike } from "./bike";
import s from "./e-bike.module.css";

/** Three windows on the same drawing. */
export function Details() {
  const [out, setOut] = useState(false);
  return (
    <section className={s.details} id="parts" aria-labelledby="parts-title">
      <h2 id="parts-title">Look closer. It is all still there.</h2>
      <figure className={s.partBattery} data-out={out}>
        <svg viewBox="330 -700 700 860" aria-hidden="true">
          <Bike />
        </svg>
        <figcaption>
          <h3>The battery lifts out</h3>
          <p>
            Turn the key, pull it towards you, carry 2.9 kg indoors. It charges on any wall socket
            in four and a half hours.
          </p>
          <button
            type="button"
            className={s.plain}
            aria-pressed={out}
            onClick={() => setOut((v) => !v)}
          >
            {out ? "Put it back" : "Lift it out"}
          </button>
        </figcaption>
      </figure>
      <figure className={s.partMotor}>
        <svg viewBox="130 -210 720 440" aria-hidden="true">
          <Bike />
        </svg>
        <figcaption>
          <h3>The motor sits at the pedals</h3>
          <p>
            Low and in the middle, so the bike stays balanced when you push it. It helps up to 25
            km/h and only while you pedal.
          </p>
        </figcaption>
      </figure>
      <figure className={s.partLight}>
        <svg viewBox="690 -720 560 520" aria-hidden="true">
          <path d="M984 -520L1300 -640V-250L984 -452Z" className={s.glow} />
          <Bike />
        </svg>
        <figcaption>
          <h3>The light is part of the bike</h3>
          <p>
            It runs from the main battery and comes on when you set off. Nothing to clip on, nothing
            to charge.
          </p>
        </figcaption>
      </figure>
    </section>
  );
}
