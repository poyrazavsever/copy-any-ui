"use client";

import type { CSSProperties } from "react";
import { count, DAYS, PRODUCT_IDS, PRODUCTS } from "./data";
import { Choice, useOrder } from "./order";
import { PressSheet } from "./press-sheet";
import s from "./print-shop.module.css";

export function Hero() {
  const { order, q, set, pick } = useOrder();
  const { p } = q;
  const by = `by ${q.ready}`;
  const chars = {
    "--line": q.words.length + 1 + by.length,
    "--longest": Math.max(q.words.length, by.length),
  } as CSSProperties;

  return (
    <section className={s.hero} aria-labelledby="hero-title">
      <h1 id="hero-title" className={s.title} style={chars}>
        <span>{q.words}</span> <span>{by}</span>
      </h1>

      <div className={s.field}>
        <div className={s.bench}>
          <div className={s.tabs}>
            {PRODUCT_IDS.map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={id === order.product}
                onClick={() => id !== order.product && pick(id)}
              >
                {PRODUCTS[id].tab}
              </button>
            ))}
          </div>

          <PressSheet />

          <div className={s.ticket}>
            <Choice
              legend="Paper"
              options={p.papers.map((x) => x.name)}
              value={order.paper}
              onChange={(paper) => set({ paper })}
            />
            <Choice
              legend={p.side}
              options={p.sides}
              value={order.side}
              onChange={(side) => set({ side: side as 0 | 1 })}
            />
            <Choice
              legend="Finish"
              options={p.finishes.map((x) => x.name)}
              value={order.finish}
              onChange={(finish) => set({ finish })}
            />
            <Choice
              legend="Amount"
              options={p.steps.map((x) => count(x.amount))}
              value={order.step}
              onChange={(step) => set({ step })}
            />
            <Choice
              legend="File by noon"
              options={DAYS.map((d) => d.slice(0, 3))}
              value={order.day}
              onChange={(day) => set({ day })}
            />

            <div className={s.sum}>
              <p className={s.price} aria-live="polite">
                <strong>£{q.print}</strong>
                <span>
                  {q.each} each
                  <br />
                  Ready {q.ready}, 4 pm
                </span>
              </p>
              <a className={s.button} href="#order">
                Order {q.step.amount === 1 ? "it" : "these"}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
