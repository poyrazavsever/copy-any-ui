"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import s from "./saas-appointments.module.css";

const CHAIRS = [1, 2, 3, 4, 5, 6, 7, 8];
const EACH = 29;

function Stepper(props: {
  label: string;
  one: string;
  value: number;
  max: number;
  onStep: (n: number) => void;
}) {
  const { label, one, value, max, onStep } = props;
  return (
    // biome-ignore lint/a11y/useSemanticElements: a stepper is a small group, not a form section
    <div className={s.stepper} role="group" aria-label={label}>
      <span>{label}</span>
      <button
        type="button"
        aria-label={`One ${one} less`}
        disabled={value === 1}
        onClick={() => onStep(value - 1)}
      >
        <Minus size={20} aria-hidden="true" />
      </button>
      <output>{value}</output>
      <button
        type="button"
        aria-label={`One ${one} more`}
        disabled={value === max}
        onClick={() => onStep(value + 1)}
      >
        <Plus size={20} aria-hidden="true" />
      </button>
    </div>
  );
}

export function Price() {
  const [chairs, setChairs] = useState(3);
  const [places, setPlaces] = useState(1);
  return (
    <section className={s.price} id="price" aria-labelledby="price-title">
      <svg width="0" height="0" aria-hidden="true" className={s.defs}>
        <symbol id="gapling-chair" viewBox="0 0 120 160">
          <g fill="none" stroke="var(--sec-accent-fg)" strokeWidth="7" strokeLinejoin="round">
            <path d="M34 66H80V92" strokeLinecap="round" />
            <path d="M88 100L100 132H116" strokeLinecap="round" />
          </g>
          <rect x="54" y="104" width="12" height="46" fill="var(--sec-accent-fg)" />
          <rect x="28" y="150" width="64" height="10" rx="5" fill="var(--sec-accent-fg)" />
          <rect
            x="14"
            y="10"
            width="20"
            height="94"
            rx="10"
            transform="rotate(-6 24 104)"
            fill="var(--sec-block)"
          />
          <rect x="20" y="86" width="76" height="22" rx="11" fill="var(--sec-block)" />
        </symbol>
      </svg>
      <div className={s.priceTop}>
        <h2 id="price-title">
          <span className={s.sum}>£{EACH * places}</span>
          <span className={s.per}>
            a month for {places === 1 ? "your place" : `${places} places`}, however many chairs
          </span>
        </h2>
        <div className={s.priceText}>
          <Stepper label="Chairs" one="chair" value={chairs} max={8} onStep={setChairs} />
          <Stepper label="Places" one="place" value={places} max={6} onStep={setPlaces} />
          <p>
            Everything on this page is in it, and 300 texts a month for each place. After that, 5p a
            text. Prices without VAT. The first 30 days are free.
          </p>
        </div>
      </div>
      <div className={s.chairs} aria-hidden="true">
        {CHAIRS.map((n) => (
          <span key={n}>
            <svg viewBox="0 0 120 160" data-in={n <= chairs || undefined} aria-hidden="true">
              <use href="#gapling-chair" />
            </svg>
          </span>
        ))}
      </div>
      <p className={s.pays}>
        One root colour saved is £84. That is almost three months of Gapling.
      </p>
    </section>
  );
}
