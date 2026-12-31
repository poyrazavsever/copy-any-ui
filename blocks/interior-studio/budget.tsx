"use client";

import { type CSSProperties, type FormEvent, useState } from "react";
import { euros, FEE_LEAST, FEE_METRE, guide, LEVELS, PARTS } from "./costs";
import s from "./interior-studio.module.css";

export function Budget() {
  const [metres, setMetres] = useState(24);
  const [level, setLevel] = useState(1);
  const [sent, setSent] = useState(false);
  const sum = guide(metres, level);
  const side = Math.sqrt(metres).toFixed(1);

  function ask(e: FormEvent) {
    e.preventDefault();
    setSent(true);
  }

  return (
    <>
      <section className={s.budget} id="costs" aria-labelledby="costs-title">
        <h2 id="costs-title">What it costs, and when you pay</h2>
        <div className={s.controls}>
          <label>
            <span>
              The room is <b>{metres} square metres</b>
            </span>
            <input
              type="range"
              min={8}
              max={60}
              value={metres}
              aria-valuetext={`${metres} square metres`}
              onChange={(e) => setMetres(Number(e.target.value))}
            />
          </label>
          <fieldset className={s.levels}>
            <legend className={s.hidden}>How much changes</legend>
            {LEVELS.map((l, i) => (
              <label key={l.name}>
                <input
                  type="radio"
                  name="level"
                  checked={level === i}
                  onChange={() => setLevel(i)}
                />
                <span className={s.level}>
                  <b>{l.name}</b>
                  <span className={s.levelText}>{l.text}</span>
                  <span className={s.metre}>{euros(l.metre)} a square metre</span>
                </span>
              </label>
            ))}
          </fieldset>
        </div>
        <div className={s.floor}>
          <div
            className={s.square}
            style={{ "--edge": `${(Math.sqrt(metres) / Math.sqrt(60)) * 100}%` } as CSSProperties}
          >
            <p>
              {side} by {side} m
            </p>
          </div>
        </div>
        <div className={s.sum} aria-live="polite">
          <p className={s.total}>{euros(sum.total)}</p>
          <p className={s.sumText}>
            {euros(sum.work)} for the work, {euros(sum.fee)} for us ({euros(FEE_METRE)} a square
            metre, {euros(FEE_LEAST)} at least). A guide with tax, not a quote: old houses hide
            things. You get a fixed price before anything starts.
          </p>
        </div>
        <ol className={s.parts}>
          {PARTS.map((p, i) => (
            <li key={p.when} style={{ "--share": p.share } as CSSProperties}>
              <b>{euros(sum.parts[i])}</b>
              <span>{p.when}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className={s.visit} id="visit" aria-labelledby="visit-title">
        <h2 id="visit-title">Shall we come and look?</h2>
        {sent ? (
          <div className={s.sent} role="status">
            <p>
              Thank you. We will write within two working days with three dates for a visit to your{" "}
              {metres} square metres.
            </p>
            <button type="button" className={s.quiet} onClick={() => setSent(false)}>
              Send another
            </button>
          </div>
        ) : (
          <form onSubmit={ask}>
            <p>
              An hour in the room, tape measure and all. It costs nothing and you keep the sketch.
              We will bring what you set above: a {LEVELS[level].name.toLowerCase()} of {metres}{" "}
              square metres.
            </p>
            <label>
              <span>Name</span>
              <input required autoComplete="name" />
            </label>
            <label>
              <span>Email</span>
              <input required type="email" autoComplete="email" />
            </label>
            <button type="submit" className={s.button}>
              Ask for a visit
            </button>
          </form>
        )}
      </section>
    </>
  );
}
