"use client";

import { type CSSProperties, useState } from "react";
import { monthly, PRICE, pounds } from "./data";
import s from "./house-listing.module.css";

function Slide(p: {
  label: string;
  value: number;
  text: string;
  min: number;
  max: number;
  step: number;
  onChange: (n: number) => void;
}) {
  const at = (p.value - p.min) / (p.max - p.min);
  return (
    <label className={s.slide}>
      <span>{p.label}</span>
      <output>{p.text}</output>
      <input
        type="range"
        min={p.min}
        max={p.max}
        step={p.step}
        value={p.value}
        aria-valuetext={p.text}
        style={{ "--fill": at } as CSSProperties}
        onChange={(e) => p.onChange(Number(e.target.value))}
      />
    </label>
  );
}

export function Costs() {
  const [price, setPrice] = useState(PRICE);
  const [own, setOwn] = useState(245_000);
  const [years, setYears] = useState(25);
  const [rate, setRate] = useState(4.8);
  const loan = price - own;
  const pay = monthly(loan, years, rate);
  const all = pay * years * 12;
  const interest = all - loan;

  return (
    <section id="costs" className={s.costs}>
      <h2>In a month, about</h2>
      <div className={s.month}>
        <p aria-live="polite">{pounds(pay)}</p>
        <div
          className={s.split}
          style={{ "--loan": loan / all } as CSSProperties}
          aria-hidden="true"
        >
          <i />
          <i />
        </div>
        <dl>
          <div>
            <dt>You borrow</dt>
            <dd>{pounds(loan)}</dd>
          </div>
          <div>
            <dt>Interest over {years} years</dt>
            <dd>{pounds(interest)}</dd>
          </div>
        </dl>
      </div>
      <div className={s.slides}>
        <Slide
          label="Price you offer"
          value={price}
          text={pounds(price)}
          min={780_000}
          max={860_000}
          step={5_000}
          onChange={setPrice}
        />
        <Slide
          label="Your own money"
          value={own}
          text={pounds(own)}
          min={85_000}
          max={600_000}
          step={5_000}
          onChange={setOwn}
        />
        <Slide
          label="Years"
          value={years}
          text={`${years} years`}
          min={10}
          max={35}
          step={1}
          onChange={setYears}
        />
        <Slide
          label="Interest rate"
          value={rate}
          text={`${rate.toFixed(1)}% a year`}
          min={1}
          max={8}
          step={0.1}
          onChange={setRate}
        />
      </div>
      <p className={s.careful}>
        A sum, not an offer. It assumes one rate for the whole time and equal payments each month.
        Tax on the purchase, a solicitor, insurance and council tax come on top. Ask a lender or an
        independent adviser before you decide.
      </p>
    </section>
  );
}
