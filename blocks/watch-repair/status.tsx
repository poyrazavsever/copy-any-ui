"use client";

import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { parcels, steps } from "./parcels";
import s from "./watch-repair.module.css";

export function Status() {
  const [text, setText] = useState("2041");
  const [number, setNumber] = useState("2041");
  const parcel = parcels.find((p) => p.number === number);

  const find = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 4);
    setText(digits);
    if (digits.length === 4) setNumber(digits);
  };

  return (
    <section className={s.status} aria-labelledby="status-title" id="status">
      <h2 id="status-title">Where is my watch?</h2>
      <form
        className={s.lookup}
        onSubmit={(e) => {
          e.preventDefault();
          setNumber(text);
        }}
      >
        <label htmlFor="repair-number">Repair number</label>
        <div className={s.numberField}>
          <input
            id="repair-number"
            value={text}
            onChange={(e) => find(e.target.value)}
            onFocus={(e) => e.target.select()}
            inputMode="numeric"
            autoComplete="off"
            maxLength={8}
          />
          <button type="submit" aria-label="Look up">
            <ArrowRight aria-hidden="true" />
          </button>
        </div>
        <p className={s.demo}>
          Demo numbers
          {parcels.map((p) => (
            <button
              key={p.number}
              type="button"
              aria-pressed={p.number === number}
              onClick={() => find(p.number)}
            >
              {p.number}
            </button>
          ))}
        </p>
      </form>
      <div className={s.found} aria-live="polite">
        {parcel ? (
          <>
            <p className={s.which}>
              <strong>{parcel.watch}</strong>
              <span>{parcel.job}</span>
            </p>
            <ol className={s.track}>
              {steps.map((step, i) => (
                <li
                  key={step}
                  data-done={i < parcel.dates.length || undefined}
                  aria-current={i === parcel.dates.length - 1 ? "step" : undefined}
                >
                  <i aria-hidden="true" />
                  <strong>{step}</strong>
                  <span>{parcel.dates[i] ?? "To come"}</span>
                </li>
              ))}
            </ol>
            <div className={s.note}>
              <p>{parcel.note}</p>
              <p>{parcel.next}</p>
            </div>
          </>
        ) : (
          <p className={s.none}>
            We have no repair {number ? `with the number ${number}` : "without a number"}. It is on
            the slip in your parcel, or call us on <a href="tel:+441632960187">01632 960187</a>.
          </p>
        )}
      </div>
    </section>
  );
}
