"use client";

import { Check, Plus } from "lucide-react";
import type { CSSProperties } from "react";
import { useLook } from "./look-context";
import s from "./nail-bar.module.css";
import { ALMOND, duration, EXTRAS, LENGTHS, quote, TIDY } from "./studio";

const NOTES = {
  short: "Gel on your own nails, to the fingertip",
  medium: "Soft tips and gel, a little past the finger",
  long: "Full tips and gel, for an entrance",
};

function Row(props: {
  name: string;
  note: string;
  price: number;
  minutes: number;
  on: boolean;
  extra?: boolean;
  onPick: () => void;
}) {
  const { name, note, price, minutes, on, extra, onPick } = props;
  return (
    <li>
      <h3>{name}</h3>
      <p>{note}</p>
      <span className={s.time} style={{ "--minutes": minutes } as CSSProperties}>
        <i aria-hidden="true" />
        {duration(minutes)}
      </span>
      <strong>
        {extra && "+"}£{price}
      </strong>
      <button
        type="button"
        aria-pressed={on}
        onClick={onPick}
        aria-label={`${name}, ${on ? "chosen" : "choose"}`}
      >
        {on ? <Check aria-hidden="true" /> : <Plus aria-hidden="true" />}
      </button>
    </li>
  );
}

export function Prices() {
  const look = useLook();
  const { tidy, length, extras, set, toggle } = look;
  const bill = quote(look);
  return (
    <section className={s.prices} id="prices" aria-labelledby="prices-title">
      <h2 id="prices-title">You pay for length, not colour</h2>
      <p className={s.aside}>
        Every polish costs the same. Almond adds £{ALMOND.price} and {ALMOND.minutes} minutes of
        filing. The bars show how long you sit.
      </p>
      <ul className={s.rows}>
        {LENGTHS.map((l) => (
          <Row
            key={l.id}
            name={`${l.name} gel`}
            note={NOTES[l.id]}
            price={l.price}
            minutes={l.minutes}
            on={!tidy && length === l.id}
            onPick={() => set({ tidy: false, length: l.id })}
          />
        ))}
        <Row
          name="A tidy, no polish"
          note="Shape, cuticles, oil, and off you go"
          price={TIDY.price}
          minutes={TIDY.minutes}
          on={tidy}
          onPick={() => set({ tidy: true })}
        />
      </ul>
      <h3 className={s.addTitle}>Add to any of them</h3>
      <ul className={s.rows}>
        {EXTRAS.map((e) => (
          <Row
            key={e.id}
            name={e.name}
            note={e.note}
            price={e.price}
            minutes={e.minutes}
            extra
            on={extras.includes(e.id)}
            onPick={() => toggle(e.id)}
          />
        ))}
      </ul>
      <p className={s.sum} aria-live="polite">
        <span>Your visit</span>
        <strong>£{bill.price}</strong>
        <span>{duration(bill.minutes)}</span>
        <a href="#book">Pick a time</a>
      </p>
    </section>
  );
}
