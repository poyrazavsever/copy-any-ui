"use client";

import { type CSSProperties, useId, useState } from "react";
import { Choice } from "./order";
import s from "./print-shop.module.css";

/** Pence. */
const PLAIN = 5;
const COLOUR = 25;
const BINDINGS = [
  { name: "Comb", pence: 350, when: "While you wait" },
  { name: "Soft cover", pence: 800, when: "Tomorrow by noon" },
  { name: "Hard cover", pence: 2400, when: "In two working days" },
];
const money = (pence: number) => `£${(pence / 100).toFixed(2)}`;

function Slider({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
}) {
  const id = useId();
  const part = max > min ? (value - min) / (max - min) : 0;
  return (
    <div className={s.slider}>
      <label htmlFor={id}>{label}</label>
      <output htmlFor={id}>{value}</output>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        value={value}
        style={{ "--part": part } as CSSProperties}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}

export function Copies() {
  const [pages, setPages] = useState(120);
  const [colour, setColour] = useState(16);
  const [copies, setCopies] = useState(3);
  const [bind, setBind] = useState(1);
  const inColour = Math.min(colour, pages);
  const b = BINDINGS[bind];
  const one = (pages - inColour) * PLAIN + inColour * COLOUR + b.pence;
  const spine = pages / 10;

  return (
    <section className={s.copies} id="copies" aria-labelledby="copies-title">
      <div className={s.copiesGrid}>
        <div className={s.copiesText}>
          <h2 id="copies-title">Thesis due? Bring it on a stick.</h2>
          <p>
            Plain pages are {PLAIN}p, colour pages {COLOUR}p, printed on one side. Show a student
            card or don’t, the price is the same.
          </p>
          <div className={s.book} aria-hidden="true">
            {Array.from({ length: copies }, (_, i) => `copy ${i + 1}`).map((id) => (
              <span key={id} data-bind={b.name} style={{ "--spine": spine } as CSSProperties} />
            ))}
          </div>
          <p>{spine.toFixed(0)} mm of paper a copy.</p>
        </div>

        <div className={s.copiesForm}>
          <Slider label="Pages" value={pages} min={20} max={300} onChange={setPages} />
          <Slider
            label="Of those in colour"
            value={inColour}
            min={0}
            max={pages}
            onChange={setColour}
          />
          <Choice
            legend="Copies"
            options={["1", "2", "3", "4", "5"]}
            value={copies - 1}
            onChange={(i) => setCopies(i + 1)}
          />
          <Choice
            legend="Binding"
            options={BINDINGS.map((x) => x.name)}
            value={bind}
            onChange={setBind}
          />
          <p className={s.price} aria-live="polite">
            <strong>{money(one * copies)}</strong>
            <span>
              {money(one)} a copy, {money(b.pence)} of it binding
              <br />
              {b.when}
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
