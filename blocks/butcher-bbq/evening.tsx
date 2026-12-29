"use client";

import { type CSSProperties, useState } from "react";
import s from "./butcher-bbq.module.css";
import { capital, clock } from "./food";
import { useOrder } from "./order";
import { Stepper } from "./stepper";

/** Everything on the order, counted back from the moment you eat. */
export function Evening() {
  const { lines } = useOrder();
  const [eat, setEat] = useState(18 * 60);
  const first = Math.max(...lines.map((l) => l.food.on));
  const light = first + 40;
  const span = Math.ceil(light / 15) * 15;
  const ticks = Array.from({ length: span / 15 + 1 }, (_, i) => span - i * 15);

  const steps = [
    {
      id: "fire",
      name: "Light the charcoal",
      how: "Wait 40 minutes, until it is grey with ash",
      on: light,
      off: first,
    },
    ...lines
      .map(({ food, pieces }) => ({
        id: food.id,
        name: `${pieces} ${pieces === 1 ? food.one : food.many}`,
        how: `${food.how}, ${food.on - food.off} min`,
        on: food.on,
        off: food.off,
      }))
      .sort((a, b) => b.on - a.on),
  ];

  return (
    <section className={s.evening} id="planner" aria-labelledby="planner-title">
      <div className={s.eveningHead}>
        <h2 id="planner-title">
          Eat at <span className={s.time}>{clock(eat)}</span>
        </h2>
        <div className={s.eat}>
          <Stepper
            label="Time to eat"
            value={eat}
            min={13 * 60}
            max={21 * 60}
            step={30}
            show={clock(eat)}
            onChange={setEat}
          />
          <p>Your own order, counted back. It all comes off in the last eight minutes.</p>
        </div>
      </div>
      <div className={s.chart} style={{ "--cols": span / 15 } as CSSProperties}>
        <div className={s.axis} aria-hidden="true">
          {ticks.map((t) => (
            <span key={t} style={{ left: `${(100 - (t / span) * 100).toFixed(2)}%` }}>
              {clock(eat - t)}
            </span>
          ))}
        </div>
        <ol>
          {steps.map((step) => (
            <li key={step.id}>
              <time className={s.time}>{clock(eat - step.on)}</time>
              <div>
                <h3>{capital(step.name)}</h3>
                <p>
                  {step.how}
                  {step.id !== "fire" && `. Off at ${clock(eat - step.off)}`}
                </p>
              </div>
              <div className={s.track} aria-hidden="true">
                <span
                  data-fire={step.id === "fire" || undefined}
                  style={{
                    left: `${(100 - (step.on / span) * 100).toFixed(2)}%`,
                    width: `${(((step.on - step.off) / span) * 100).toFixed(2)}%`,
                  }}
                />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
