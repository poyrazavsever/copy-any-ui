"use client";

import { type FormEvent, useMemo, useState } from "react";
import { type Drink, ices, milks, pounds, price, recipe, sizes, syrups } from "./drink";
import { Glass } from "./glass";
import s from "./iced-coffee-bar.module.css";

const slots = [
  ["8.10", "ready"],
  ["8.20", "full"],
  ["8.30", "ready"],
  ["8.40", "ready"],
  ["8.50", "full"],
  ["9.00", "ready"],
  ["9.10", "ready"],
  ["9.20", "ready"],
];

type Row = {
  key: keyof Drink;
  title: string;
  options: Record<string, { label: string; add?: number }>;
};
const rows: Row[] = [
  { key: "size", title: "Size", options: sizes },
  { key: "milk", title: "Milk", options: milks },
  { key: "ice", title: "Ice", options: ices },
  { key: "syrup", title: "Syrup", options: syrups },
];

export function Mixer() {
  const [drink, setDrink] = useState<Drink>({
    size: "large",
    milk: "whole",
    ice: "normal",
    syrup: "cherry",
  });
  const [slot, setSlot] = useState("8.30");
  const [name, setName] = useState("");
  const [sent, setSent] = useState(false);
  const parts = useMemo(() => recipe(drink), [drink]);
  const sum = pounds(price(drink));

  const order = (e: FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <section className={s.mixer} id="mix" aria-labelledby="mix-title">
      <div className={s.stage}>
        <Glass drink={drink} />
        <dl className={s.parts} aria-live="polite">
          <div>
            <dt>Ice</dt>
            <dd>{parts.ice} ml</dd>
          </div>
          <div>
            <dt>Coffee</dt>
            <dd>{parts.coffee} ml</dd>
          </div>
          <div data-off={parts.milk === 0 || undefined}>
            <dt>Milk</dt>
            <dd>{parts.milk} ml</dd>
          </div>
          <div data-off={parts.syrup === 0 || undefined}>
            <dt>Syrup</dt>
            <dd>{parts.syrup} ml</dd>
          </div>
        </dl>
        <p className={s.sum}>
          <strong>{sum}</strong>
          <span>{parts.full} ml</span>
        </p>
      </div>

      <form className={s.choices} onSubmit={order}>
        <h2 id="mix-title">Mix your own</h2>
        {rows.map((row) => (
          <fieldset key={row.key}>
            <legend>{row.title}</legend>
            <div>
              {Object.entries(row.options).map(([id, o]) => (
                <label key={id}>
                  <input
                    type="radio"
                    name={row.key}
                    checked={drink[row.key] === id}
                    onChange={() => {
                      setDrink({ ...drink, [row.key]: id } as Drink);
                      setSent(false);
                    }}
                  />
                  <span>
                    {o.label}
                    {o.add ? <small>+{pounds(o.add)}</small> : null}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
        <fieldset className={s.slots}>
          <legend>At the window tomorrow</legend>
          <div>
            {slots.map(([t, state]) => (
              <label key={t}>
                <input
                  type="radio"
                  name="slot"
                  disabled={state === "full"}
                  checked={slot === t}
                  onChange={() => {
                    setSlot(t);
                    setSent(false);
                  }}
                />
                <span>{t}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className={s.order}>
          <label>
            Name on the cup
            <input
              type="text"
              required
              maxLength={16}
              autoComplete="given-name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setSent(false);
              }}
            />
          </label>
          <button type="submit">Order for {sum}</button>
        </div>
        <p className={s.sent} role="status">
          {sent
            ? `Done, ${name}. Your cup is at the window at ${slot}. You pay ${sum} there.`
            : "You pay when you pick it up, by card or cash."}
        </p>
      </form>
    </section>
  );
}
