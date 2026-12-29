"use client";

import { useState } from "react";
import { Ink, type Trade } from "./ink";
import s from "./saas-loyalty.module.css";
import { ordinal } from "./sums";

const GIVES: { id: Trade; name: string; shop: string }[] = [
  { id: "coffee", name: "Coffee", shop: "Low Tide Coffee" },
  { id: "haircut", name: "Haircut", shop: "Second Chair" },
  { id: "croissant", name: "Croissant", shop: "Plain Butter" },
];
const COUNTS = [6, 8, 10];
const LOOKS = [
  { id: "white", name: "Red on white" },
  { id: "red", name: "White on red" },
  { id: "plum", name: "Pink on plum" },
];

export function Setup() {
  const [give, setGive] = useState(GIVES[1]);
  const [count, setCount] = useState(8);
  const [look, setLook] = useState("red");
  const slots = Array.from({ length: count }, (_, i) => i + 1);

  return (
    <section className={s.setup} id="setup" aria-labelledby="setup-title">
      <h2 id="setup-title">Three choices and your card is ready</h2>

      <div className={s.sample} data-look={look} data-count={count}>
        <p>
          {give.shop}
          <span>
            Every {ordinal(count)} {give.name.toLowerCase()} is free
          </span>
        </p>
        <ol aria-label={`Preview: ${count} places, the last one free`}>
          {slots.map((n) => (
            <li key={n}>
              {n <= 3 ? <Ink n={n} trade={give.id} /> : <span>{n === count ? "free" : n}</span>}
            </li>
          ))}
        </ol>
      </div>

      <div className={s.choices}>
        <fieldset>
          <legend>What you give</legend>
          {GIVES.map((g) => (
            <label key={g.id}>
              <input
                type="radio"
                name="thump-give"
                checked={g.id === give.id}
                onChange={() => setGive(g)}
              />
              <span>{g.name}</span>
            </label>
          ))}
        </fieldset>
        <fieldset>
          <legend>Which one is free</legend>
          {COUNTS.map((n) => (
            <label key={n}>
              <input
                type="radio"
                name="thump-count"
                checked={n === count}
                onChange={() => setCount(n)}
              />
              <span>The {ordinal(n)}</span>
            </label>
          ))}
        </fieldset>
        <fieldset>
          <legend>Ink and card</legend>
          {LOOKS.map((l) => (
            <label key={l.id}>
              <input
                type="radio"
                name="thump-look"
                checked={l.id === look}
                onChange={() => setLook(l.id)}
              />
              <span>{l.name}</span>
            </label>
          ))}
        </fieldset>
      </div>
    </section>
  );
}
