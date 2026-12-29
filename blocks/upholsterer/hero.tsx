"use client";

import { LiveChair } from "./chair";
import { FABRICS, pounds, thousands } from "./data";
import { Cloth } from "./fabrics";
import { ENVELOPE_SIZE, useShop } from "./shop";
import s from "./upholsterer.module.css";

export function Hero() {
  const { fabric, setFabric, samples, toggleSample } = useShop();
  const packed = samples.includes(fabric.id);
  const full = !packed && samples.length >= ENVELOPE_SIZE;
  return (
    <section className={s.hero} aria-labelledby="hero-title">
      <h1 id="hero-title">
        The same <br className={s.wide} />
        chair, <br className={s.wide} />
        again
      </h1>
      <p className={s.lead}>
        We take your chair back to its frame, rebuild the seat and cover it in cloth you choose
        here. Good for another thirty years.
      </p>
      <LiveChair fabric={fabric} className={s.chair} />
      <div className={s.ticket}>
        <div aria-live="polite">
          <h2>{fabric.full}</h2>
          <dl>
            <div>
              <dt>Cloth</dt>
              <dd>{fabric.made}</dd>
            </div>
            <div>
              <dt>Rub count</dt>
              <dd>{thousands(fabric.rubs)}</dd>
            </div>
            <div>
              <dt>A metre</dt>
              <dd>{pounds(fabric.price)}</dd>
            </div>
            <div>
              <dt>Armchair, 5 m</dt>
              <dd>{pounds(fabric.price * 5)}</dd>
            </div>
          </dl>
        </div>
        <a className={s.button} href="#quote">
          Price the whole job
        </a>
        {full ? (
          <a className={s.quiet} href="#samples">
            Your envelope is full
          </a>
        ) : (
          <button
            type="button"
            className={s.quiet}
            aria-pressed={packed}
            onClick={() => toggleSample(fabric.id)}
          >
            {packed ? "In your sample envelope" : "Post me a sample"}
          </button>
        )}
      </div>
      <fieldset className={s.rail}>
        <legend className={s.hidden}>Cover the chair in</legend>
        {FABRICS.map((f) => (
          <label key={f.id} className={s.swatch}>
            <input
              type="radio"
              name="hero-cloth"
              value={f.id}
              checked={f.id === fabric.id}
              onChange={() => setFabric(f.id)}
              aria-label={`${f.full}, ${pounds(f.price)} a metre`}
            />
            <Cloth fabric={f} className={s.swatchCloth} />
            <span aria-hidden="true">{f.name}</span>
          </label>
        ))}
      </fieldset>
    </section>
  );
}
