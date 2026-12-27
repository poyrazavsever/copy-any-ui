"use client";

import { type CSSProperties, useRef, useState } from "react";
import { BOOKS } from "./books";
import s from "./bookshop.module.css";
import { Cover } from "./covers";
import { useShop } from "./shop";

const LOW = 80;
const HIGH = 140;
const books = BOOKS.filter((b) => b.child).sort((a, b) => (a.child ?? 0) - (b.child ?? 0));
const marks = [80, 90, 100, 110, 120, 130, 140];

export function Children() {
  const { open, basket, sold } = useShop();
  const [tall, setTall] = useState(102);
  const nodes = useRef<Record<string, HTMLButtonElement | null>>({});
  const best = books.reduce((a, b) =>
    Math.abs((b.child ?? 0) - tall) < Math.abs((a.child ?? 0) - tall) ? b : a,
  );
  return (
    <section
      className={s.children}
      id="children"
      aria-labelledby="children-title"
      style={{ "--tall": (tall - LOW) / (HIGH - LOW) } as CSSProperties}
    >
      <div className={s.childText}>
        <h2 id="children-title">How tall is your reader?</h2>
        <label className={s.slider}>
          <span>
            <output>{tall} cm</output>, in socks
          </span>
          <input
            type="range"
            min={LOW}
            max={HIGH}
            value={tall}
            onChange={(e) => setTall(Number(e.target.value))}
            style={{ "--at": (tall - LOW) / (HIGH - LOW) } as CSSProperties}
          />
        </label>
        <p aria-live="polite">
          <b>{best.title}.</b> {best.note}
        </p>
        <p>
          Story time is on Saturdays at 10:30, on the blue rug. It is free, and grown-ups may lie
          down too.
        </p>
      </div>
      <div className={s.chart}>
        <ol aria-hidden="true">
          {marks.map((m) => (
            <li key={m} style={{ "--m": (m - LOW) / (HIGH - LOW) } as CSSProperties}>
              {m}
            </li>
          ))}
        </ol>
        <span className={s.mark} aria-hidden="true" />
        {books.map((b) => {
          const gone = basket.includes(b.id) || sold.includes(b.id);
          return (
            <button
              key={b.id}
              ref={(node) => {
                nodes.current[b.id] = node;
              }}
              type="button"
              data-opens
              data-best={b === best}
              disabled={gone}
              aria-label={gone ? `${b.title}, in your basket` : `Open ${b.title}`}
              onClick={() => open(b.id, nodes.current[b.id])}
              style={{ "--m": ((b.child ?? LOW) - LOW) / (HIGH - LOW) } as CSSProperties}
            >
              <span data-cover>
                <Cover book={b} />
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
