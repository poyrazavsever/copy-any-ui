"use client";

import { type KeyboardEvent, useRef, useState } from "react";
import { useShop } from "./bag";
import s from "./greengrocer-season.module.css";
import { amount, DISHES, dishTotal, PRODUCE, pounds, produceItem } from "./shop";

export function Cook() {
  const { add } = useShop();
  const [at, setAt] = useState(0);
  const [done, setDone] = useState("");
  const tabs = useRef<HTMLDivElement>(null);
  const dish = DISHES[at];

  const pick = (i: number) => {
    setAt(i);
    setDone("");
  };
  const keys = (e: KeyboardEvent) => {
    const by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!by) return;
    e.preventDefault();
    const next = (at + by + DISHES.length) % DISHES.length;
    pick(next);
    tabs.current?.querySelectorAll("button")[next].focus();
  };

  return (
    <section className={s.cook} id="tonight" aria-labelledby="cook-title">
      <div className={s.cookHead}>
        <h2 id="cook-title">Three things, one dinner</h2>
        <div className={s.tabs} role="tablist" aria-label="Dishes" ref={tabs}>
          {DISHES.map((d, i) => (
            <button
              type="button"
              role="tab"
              key={d.id}
              id={`dish-${d.id}`}
              aria-selected={i === at}
              aria-controls="dish"
              tabIndex={i === at ? 0 : -1}
              onClick={() => pick(i)}
              onKeyDown={keys}
            >
              {d.name}
            </button>
          ))}
        </div>
      </div>

      <div id="dish" role="tabpanel" aria-labelledby={`dish-${dish.id}`} className={s.dish}>
        <ul className={s.three}>
          {dish.parts.map((p) => {
            const item = produceItem(p.id);
            const long = PRODUCE[p.id].pack === "row";
            return (
              <li key={p.id}>
                <svg viewBox={long ? "-100 -98 200 200" : "-66 -80 132 132"} aria-hidden="true">
                  <use href={`#gs-${p.id}`} transform={long ? "rotate(14)" : undefined} />
                </svg>
                <b>{item.name}</b>
                <span>
                  {amount(item, p.qty)} for {pounds(item.step * p.qty)}
                </span>
              </li>
            );
          })}
        </ul>
        <div className={s.method}>
          <p className={s.facts}>
            {dish.time}, {dish.serves}
          </p>
          <ol>
            {dish.steps.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ol>
          <p>From your cupboard: {dish.cupboard}.</p>
          <button
            type="button"
            className={s.light}
            onClick={() => {
              add(
                dish.parts.map((p) => ({ item: produceItem(p.id), qty: p.qty })),
                `Everything for ${dish.name.toLowerCase()} is in your bag`,
              );
              setDone(dish.id);
            }}
          >
            {done === dish.id ? "In your bag. Add again" : "Put all three in the bag"}
            <b>{pounds(dishTotal(dish))}</b>
          </button>
        </div>
      </div>
    </section>
  );
}
