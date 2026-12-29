"use client";

import { useState } from "react";
import { Boat, Swatch } from "./art";
import { useBasket } from "./basket";
import s from "./pide-oven.module.css";
import { type Filling, halfPence, PIDES, pideOf, pounds } from "./shop";

function Side({
  label,
  value,
  onPick,
}: {
  label: string;
  value: Filling;
  onPick: (id: Filling) => void;
}) {
  return (
    <fieldset className={s.side}>
      <legend>{label}</legend>
      {PIDES.map((p) => (
        <label key={p.id}>
          <input
            type="radio"
            name={label}
            value={p.id}
            checked={p.id === value}
            onChange={() => onPick(p.id)}
          />
          <span>
            <Swatch filling={p.id} className={s.swatch} />
            {p.plain}
          </span>
        </label>
      ))}
    </fieldset>
  );
}

export function HalfAndHalf() {
  const { change } = useBasket();
  const [a, setA] = useState<Filling>("sucuklu");
  const [b, setB] = useState<Filling>("ispanakli");
  const same = a === b;
  const pence = halfPence(a, b);
  const [first, second] = [pideOf(a), pideOf(b)];
  const item = same
    ? { id: a, name: first.name, pence, places: 1 }
    : {
        // The same pair the other way round is the same pide.
        id: `half-${[a, b].sort().join("-")}`,
        name: `Half ${first.name}, half ${second.name}`,
        pence,
        places: 1,
      };

  return (
    <section className={s.half} id="half" aria-labelledby="half-title">
      <h2 id="half-title">Two people, one boat</h2>
      <Boat
        filling={a}
        second={b}
        className={s.halfBoat}
        title={`One pide, ${first.plain.toLowerCase()} on the left, ${second.plain.toLowerCase()} on the right`}
      />
      <div className={s.halfRow}>
        <Side label="Left half" value={a} onPick={setA} />
        <div className={s.halfSum}>
          <p className={s.price}>{pounds(pence)}</p>
          <p>{same ? `That is a whole ${first.name}.` : "You pay the price of the dearer half."}</p>
          <button type="button" className={s.button} onClick={() => change(item, 1)}>
            Add this boat
          </button>
        </div>
        <Side label="Right half" value={b} onPick={setB} />
      </div>
    </section>
  );
}
