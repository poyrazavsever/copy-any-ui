"use client";

import type { CSSProperties } from "react";
import { JOBS, LAYERS, PARTS, type Part, VERDICTS, YEARS } from "./data";
import { Phone } from "./phone";
import s from "./phone-repair.module.css";
import { useShop } from "./state";

/** Where to touch the closed phone, in parts of its width and height. */
const SPOTS: { part: Part; side: "front" | "back"; x: number; y: number }[] = [
  { part: "screen", side: "front", x: 0.5, y: 0.68 },
  { part: "camera", side: "back", x: 0.71, y: 0.144 },
  { part: "battery", side: "back", x: 0.5, y: 0.44 },
  { part: "back", side: "back", x: 0.5, y: 0.7 },
  { part: "port", side: "back", x: 0.5, y: 0.98 },
];

const LAYER_NAMES = {
  screen: "Screen",
  port: "Port",
  battery: "Battery",
  camera: "Camera",
  back: "Back",
};

function Stage() {
  const { open, part, touch, close } = useShop();
  return (
    <div className={s.stage}>
      <Phone />
      {/* The six buttons under the stage do the same for keyboards, so these stay out of the tab order. */}
      <div className={s.spots} hidden={open}>
        {SPOTS.map((spot) => (
          <button
            key={spot.part}
            type="button"
            tabIndex={-1}
            className={s.spot}
            data-side={spot.side}
            data-part={spot.part}
            aria-label={`${JOBS[spot.part].name}, on the phone`}
            aria-pressed={part === spot.part}
            style={{ "--sx": spot.x, "--sy": spot.y } as CSSProperties}
            onClick={() => touch(spot.part)}
          />
        ))}
        <button
          type="button"
          tabIndex={-1}
          className={s.puddle}
          aria-label="Water, beside the phone"
          onClick={() => touch("water")}
        >
          <svg viewBox="0 0 120 170" aria-hidden="true">
            <path d="M52 8c26 38 44 62 44 88a44 44 0 0 1-88 0C8 70 26 46 52 8Z" />
            <path d="M99 122c9 13 14 21 14 30a14 14 0 0 1-28 0c0-9 5-17 14-30Z" />
          </svg>
        </button>
      </div>
      <div className={s.names} hidden={!open}>
        {LAYERS.map((layer, i) => (
          <button
            key={layer}
            type="button"
            tabIndex={-1}
            aria-label={`${LAYER_NAMES[layer]}, this layer`}
            aria-pressed={part === layer}
            style={{ "--i": i } as CSSProperties}
            onClick={() => touch(layer)}
          >
            <span>{LAYER_NAMES[layer]}</span>
          </button>
        ))}
      </div>
      <button type="button" className={s.close} hidden={!open} onClick={close}>
        Put it back together
      </button>
    </div>
  );
}

function Answer() {
  const { part, year, setYear } = useShop();
  const job = JOBS[part];
  const [verdict, advice] = job.advice[year];
  return (
    <section className={s.answer} aria-labelledby="answer-title">
      <div aria-live="polite">
        <h2 id="answer-title">{job.name}</h2>
        <p className={s.what}>{job.what}</p>
      </div>
      <fieldset className={s.years}>
        <legend>Your phone is from</legend>
        {YEARS.map((y) => (
          <label key={y.id}>
            <input
              type="radio"
              name="year"
              checked={year === y.id}
              onChange={() => setYear(y.id)}
            />
            <span>{y.label}</span>
            <b>£{job.price[y.id]}</b>
          </label>
        ))}
      </fieldset>
      <p className={s.takes}>
        {job.minutes ? `${job.minutes} minutes, while you wait` : "One night with us"}
      </p>
      <p className={s.advice} aria-live="polite">
        <b>{VERDICTS[verdict]}</b> {advice}
      </p>
      <div className={s.answerEnd}>
        <a className={s.go} href="#book">
          {verdict === "no" ? "Book it anyway" : "Book this repair"}
        </a>
        {verdict === "no" && <a href="#phones">Phones from £79</a>}
      </div>
    </section>
  );
}

export function Hero() {
  const { part, touch } = useShop();
  return (
    <section className={s.hero} id="prices" aria-labelledby="hero-title">
      <div className={s.headline}>
        <h1 id="hero-title">Cracked again?</h1>
        <p>
          Touch what broke. You get the price, the time and an honest opinion. Same price for every
          make.
        </p>
      </div>
      <div className={s.counter}>
        <div className={s.left}>
          <Stage />
          <fieldset className={s.parts}>
            <legend className={s.hidden}>What is broken?</legend>
            {PARTS.map((p) => (
              <button key={p} type="button" aria-pressed={part === p} onClick={() => touch(p)}>
                {JOBS[p].name}
              </button>
            ))}
          </fieldset>
        </div>
        <Answer />
      </div>
    </section>
  );
}
