"use client";

import { type CSSProperties, useId } from "react";
import { House } from "./house";
import { bill, excesses, pounds, sizes, systems } from "./plan";
import { usePlan } from "./plan-state";
import s from "./pricing-home-cover.module.css";

function Bill() {
  const { plan, change } = usePlan();
  const name = useId();
  const { lines, total } = bill(plan);
  const pay = excesses[plan.excess].pay;

  return (
    <section className={s.bill} aria-labelledby={`${name}-title`}>
      <h2 id={`${name}-title`}>Your plan</h2>
      <p className={s.total} aria-live="polite">
        <b>{pounds(total)}</b> {plan.yearly ? "a year" : "a month"}
      </p>

      <fieldset className={s.pair}>
        <legend className={s.hidden}>How you pay</legend>
        {["Monthly", "Yearly"].map((text, i) => (
          <label key={text}>
            <input
              type="radio"
              name={`${name}-pay`}
              checked={plan.yearly === !!i}
              onChange={() => change({ yearly: !!i })}
            />
            <span>{text}</span>
          </label>
        ))}
      </fieldset>

      <fieldset className={s.rooms}>
        <legend>Bedrooms</legend>
        {sizes.map((size, i) => (
          <label key={size.name}>
            <input
              type="radio"
              name={`${name}-size`}
              checked={plan.size === i}
              onChange={() => change({ size: i })}
            />
            <span>{size.name}</span>
          </label>
        ))}
      </fieldset>

      <label className={s.excess}>
        <span>
          You pay towards each repair <b>£{pay}</b>
        </span>
        <input
          type="range"
          min={0}
          max={excesses.length - 1}
          value={plan.excess}
          aria-valuetext={`£${pay}`}
          style={{ "--at": plan.excess / (excesses.length - 1) } as CSSProperties}
          onChange={(e) => change({ excess: Number(e.target.value) })}
        />
      </label>

      {lines.length ? (
        <dl className={s.lines}>
          {lines.map((l) => (
            <div key={l.key} data-sum={l.key === "twelve"}>
              <dt>{l.text}</dt>
              <dd>{pounds(l.pence)}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className={s.empty}>Nothing chosen yet. Tap a part of the house to add it.</p>
      )}
      <a className={s.button} href="#begin">
        Start this plan
      </a>
    </section>
  );
}

export function First() {
  const { plan, toggle } = usePlan();
  return (
    <section className={s.first} aria-labelledby="first-title">
      <div className={s.scene}>
        <div className={s.title}>
          <h1 id="first-title">One plan for the whole house</h1>
          <p>Tap what you want us to look after.</p>
        </div>
        <House on={plan.on} onToggle={toggle} />
        <ul className={s.keys} aria-label="Parts of the house">
          {systems.map((x) => (
            <li key={x.id}>
              <button
                type="button"
                aria-pressed={plan.on.includes(x.id)}
                onClick={() => toggle(x.id)}
              >
                {x.name}
                <span>{pounds(x.price)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <Bill />
    </section>
  );
}
