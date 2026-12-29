"use client";

import { useState } from "react";
import type { GarmentId } from "./cut";
import { GarmentShape } from "./garment";
import s from "./tailor-alterations.module.css";

type Measure = {
  name: string;
  garment: GarmentId;
  from: [number, number];
  to: [number, number];
  /** Measured across the front only, so it counts twice. */
  round: boolean;
  usual: number;
  steps: string[];
};

const MEASURES: Measure[] = [
  {
    name: "Inside leg",
    garment: "trousers",
    from: [324, 276],
    to: [368, 812],
    round: false,
    usual: 78,
    steps: [
      "Lay the trousers flat, one leg folded out of the way.",
      "Start where the four seams meet at the crotch.",
      "Follow the inside seam down to the edge of the hem.",
    ],
  },
  {
    name: "Waist",
    garment: "trousers",
    from: [172, 58],
    to: [468, 58],
    round: true,
    usual: 41,
    steps: [
      "Close the button and the zip.",
      "Pull the front and back of the waistband level.",
      "Measure straight across, edge to edge.",
    ],
  },
  {
    name: "Sleeve",
    garment: "jacket",
    from: [456, 86],
    to: [584, 650],
    round: false,
    usual: 63,
    steps: [
      "Button the jacket and lay it on its back.",
      "Start at the seam on top of the shoulder.",
      "Run the tape down the outside to the end of the cuff.",
    ],
  },
  {
    name: "Chest",
    garment: "shirt",
    from: [146, 264],
    to: [494, 264],
    round: true,
    usual: 54,
    steps: [
      "Button the shirt all the way and smooth it flat.",
      "Find the two points where sleeve and side seam meet.",
      "Measure straight across between them.",
    ],
  },
];

export function MeasureAtHome() {
  const [m, setMeasure] = useState(MEASURES[0]);
  const [tape, setTape] = useState("78");
  const cm = Number(tape.replace(",", "."));
  const full = m.round ? cm * 2 : cm;
  let result = "Type a number";
  if (cm > 0 && cm < 300) {
    result = `${(full / 2.54).toFixed(1)} inches`;
    if (m.round) result = `${Math.round(full * 10) / 10} cm all round, ${result}`;
  }
  // The sleeve is measured along its outer curve, everything else in a straight line.
  const tapeLine =
    m.name === "Sleeve"
      ? "M456 86C520 100 548 190 560 330L584 650"
      : `M${m.from.join(" ")}L${m.to.join(" ")}`;
  return (
    <section className={s.home} id="measure" aria-labelledby="measure-title">
      <div className={s.homeText}>
        <h2 id="measure-title">Measure something that already fits</h2>
        <p>It is more reliable than measuring yourself. Lay it flat and use a soft tape.</p>
        <fieldset className={s.which}>
          <legend className={s.hidden}>What to measure</legend>
          {MEASURES.map((item) => (
            <button
              key={item.name}
              type="button"
              aria-pressed={item === m}
              onClick={() => {
                setMeasure(item);
                setTape(String(item.usual));
              }}
            >
              {item.name}
            </button>
          ))}
        </fieldset>
        <ol className={s.steps}>
          {m.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <div className={s.convert}>
          <label className={s.field}>
            The tape says, in cm
            <input
              inputMode="decimal"
              value={tape}
              onChange={(event) => setTape(event.target.value)}
            />
          </label>
          <p role="status">{result}</p>
        </div>
      </div>
      <svg
        className={s.flat}
        viewBox="0 0 640 840"
        role="img"
        aria-label={`Where to measure: ${m.name.toLowerCase()}`}
      >
        <GarmentShape id={m.garment} cm={0} prefix="home" />
        <path className={s.tapeLine} d={tapeLine} />
        <circle className={s.head} cx={m.from[0]} cy={m.from[1]} r="13" />
        <circle className={s.head} cx={m.to[0]} cy={m.to[1]} r="13" />
      </svg>
    </section>
  );
}
