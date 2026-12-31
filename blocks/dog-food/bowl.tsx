"use client";

import { type CSSProperties, useEffect, useRef } from "react";
import s from "./dog-food.module.css";
import { useDog } from "./store";

/** One piece in the drawing stands for this many grams. */
const PIECE = 4;
const STEP = 28;

type Bit = { x: number; y: number; turn: number; shape: number; id: string };

/** Places in the bowl, packed row on row, sorted so that the heap grows as a low mound. */
const PLACES: Bit[] = (() => {
  const all: (Bit & { order: number })[] = [];
  for (let row = 0; row < 12; row++) {
    const y = 405 - row * 22;
    const half = 262 + row * 7;
    const count = Math.floor((half * 2) / STEP);
    for (let i = 0; i < count; i++) {
      const wobble = Math.sin(((row * 41 + i * 29) * (i + 3)) % 17);
      const x = (i - (count - 1) / 2 + ((row * 0.38) % 1) - 0.5) * STEP + wobble * 5;
      all.push({
        id: `${row}-${i}`,
        x: Math.round(500 + x),
        y: Math.round(y + Math.cos(i * 4.1 + row) * 5),
        turn: Math.round(wobble * 80),
        shape: (i * 7 + row * 3) % 3,
        order: row * 22 + (x / 40) ** 2 * 1.05 + wobble * 3,
      });
    }
  }
  return all.sort((a, b) => a.order - b.order);
})();

export function Bowl() {
  const { grams, called } = useDog();
  const count = Math.round(grams / PIECE);
  const before = useRef(count);
  const from = before.current;
  useEffect(() => {
    before.current = count;
  });

  return (
    <svg viewBox="0 0 1000 620" className={s.bowl} aria-hidden="true">
      <defs>
        <g id="df-0">
          <path
            d="M-15 -3C-15 -13 -6 -15 3 -14C13 -13 17 -6 15 3C13 12 5 14 -4 13C-13 12 -15 6 -15 -3Z"
            fill="#9c5a2c"
          />
          <path d="M-10 -5C-8 -11 0 -11 7 -9" className={s.shine} />
        </g>
        <g id="df-1">
          <path
            d="M-16 2C-17 -7 -9 -13 0 -13C10 -13 16 -8 16 0C16 9 8 13 -1 13C-9 13 -15 10 -16 2Z"
            fill="#b87238"
          />
          <path d="M-10 -4C-7 -9 1 -10 8 -7" className={s.shine} />
        </g>
        <g id="df-2">
          <path
            d="M-13 -9C-7 -15 7 -15 13 -9C17 -3 15 8 9 12C2 15 -8 14 -13 9C-17 4 -17 -4 -13 -9Z"
            fill="#7f4521"
          />
          <path d="M-9 -7C-5 -10 3 -11 8 -8" className={s.shine} />
        </g>
      </defs>
      <path
        d="M118 128L222 416Q230 432 250 432H750Q770 432 778 416L882 128Z"
        className={s.inside}
      />
      <g>
        {PLACES.slice(0, 244).map((p, i) => (
          <g
            key={p.id}
            className={s.bit}
            data-in={i < count}
            style={{ "--wait": `${Math.min(700, Math.max(0, i - from) * 10)}ms` } as CSSProperties}
          >
            <use href={`#df-${p.shape}`} transform={`translate(${p.x} ${p.y}) rotate(${p.turn})`} />
          </g>
        ))}
      </g>
      <path
        d="M66 104H128L232 404Q238 422 258 422H742Q762 422 768 404L872 104H934Q950 104 945 120L800 566Q793 588 770 588H230Q207 588 200 566L55 120Q50 104 66 104Z"
        className={s.shell}
      />
      <path d="M66 104H128L133 119H60L55 120Q50 104 66 104Z" className={s.rim} />
      <path d="M934 104H872L867 119H940L945 120Q950 104 934 104Z" className={s.rim} />
      <text x="500" y="532" className={s.called} data-long={called.length > 9}>
        {called}
      </text>
    </svg>
  );
}
