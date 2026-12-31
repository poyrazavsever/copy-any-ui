"use client";

import { useState } from "react";
import s from "./iced-coffee-bar.module.css";

const cups = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export function Stamps() {
  const [n, setN] = useState(6);
  const left = 9 - n;
  return (
    <div className={s.card}>
      <fieldset aria-label="Stamps on your card">
        {cups.map((c) => (
          <button
            key={c}
            type="button"
            aria-label={c === 10 ? "Cup 10, free" : `Cup ${c}`}
            aria-pressed={c <= n}
            onClick={() => setN(c === n ? c - 1 : c)}
          >
            <svg viewBox="0 0 60 76" aria-hidden="true">
              <path d="M6 8H54L47 66Q46 72 40 72H20Q14 72 13 66Z" />
              <path className={s.level} d="M9.5 24H50.5L45.5 65Q45 69 40 69H20Q15 69 14.5 65Z" />
            </svg>
            <span aria-hidden="true">{c === 10 ? "Free" : c}</span>
          </button>
        ))}
      </fieldset>
      <p role="status">
        {n === 10
          ? "That one was on us. Next card, please."
          : left === 0
            ? "Nine stamps. The next cup is free, any size."
            : `${left} more ${left === 1 ? "cup" : "cups"}, then one on us.`}
      </p>
    </div>
  );
}
