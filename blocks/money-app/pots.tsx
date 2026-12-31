"use client";

import { ArrowRight } from "lucide-react";
import { type CSSProperties, useState } from "react";
import s from "./money-app.module.css";
import { pounds } from "./month";

const NAMES = ["Holiday", "New bike", "Just in case"];
const START = [240, 85, 410];
const STEPS = [5, 20, 50];
const TOTAL = START.reduce((a, b) => a + b, 0);

/** Three pots. Pick where from and where to; the sum of the three never changes. */
export function Pots() {
  const [pots, setPots] = useState(START);
  const [from, setFrom] = useState(2);
  const [to, setTo] = useState(1);
  const [step, setStep] = useState(20);
  const amount = Math.min(step, pots[from]);

  function move() {
    setPots((now) => now.map((v, i) => (i === from ? v - amount : i === to ? v + amount : v)));
  }

  function pick(which: "from" | "to", i: number) {
    if (which === "from") {
      if (i === to) setTo(from);
      setFrom(i);
    } else {
      if (i === from) setFrom(to);
      setTo(i);
    }
  }

  return (
    <section className={s.pots} id="pots" aria-labelledby="pots-title">
      <div className={s.potsText}>
        <h2 id="pots-title">Three pots, and you do the pouring</h2>
        <div className={s.pour}>
          {(["from", "to"] as const).map((which) => (
            <fieldset key={which} className={s.choice}>
              <legend>{which === "from" ? "Out of" : "Into"}</legend>
              {NAMES.map((name, i) => (
                <label key={name}>
                  <input
                    type="radio"
                    name={which}
                    checked={(which === "from" ? from : to) === i}
                    onChange={() => pick(which, i)}
                  />
                  <span className={s.option}>{name}</span>
                </label>
              ))}
            </fieldset>
          ))}
          <fieldset className={s.choice}>
            <legend>How much</legend>
            {STEPS.map((v) => (
              <label key={v}>
                <input type="radio" name="step" checked={step === v} onChange={() => setStep(v)} />
                <span className={s.option}>£{v}</span>
              </label>
            ))}
          </fieldset>
          <button type="button" className={s.button} onClick={move} disabled={amount === 0}>
            {amount === 0 ? `${NAMES[from]} is empty` : `Move ${pounds(amount)}`}
            <ArrowRight size={20} strokeWidth={2.5} aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className={s.jars}>
        {NAMES.map((name, i) => (
          <div key={name} className={s.jar} data-role={i === from ? "from" : i === to ? "to" : ""}>
            <p>
              <b>{pounds(pots[i])}</b>
              {name}
            </p>
            <div className={s.level} style={{ "--full": pots[i] / TOTAL } as CSSProperties} />
          </div>
        ))}
        <p className={s.potsTotal} aria-live="polite">
          Together {pounds(pots.reduce((a, b) => a + b, 0))}, before and after.
        </p>
      </div>
    </section>
  );
}
