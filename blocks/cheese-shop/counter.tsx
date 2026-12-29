"use client";

import { type CSSProperties, type KeyboardEvent, useRef, useState } from "react";
import s from "./cheese-shop.module.css";
import { cheeseOf, cheeses, milks, pounds, priceOf, strengths } from "./cheeses";
import { calm, useShop } from "./shop";
import { Wedge } from "./solid";

const arrows: Record<string, [number, number]> = {
  ArrowRight: [1, 0],
  ArrowLeft: [-1, 0],
  ArrowDown: [0, 1],
  ArrowUp: [0, -1],
};

const place = (milk: number, strength: number) =>
  ({ "--milk": milk, "--strength": strength }) as CSSProperties;

/** Twelve cheeses: milk one way, strength the other. */
export function Counter() {
  const { setWheel } = useShop();
  const [picked, setPicked] = useState("old-drover");
  const map = useRef<HTMLFieldSetElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const cheese = cheeseOf(picked);

  // The arrow keys go to the nearest cheese that way, however the map is turned.
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const way = arrows[e.key];
    if (!way || !map.current) return;
    e.preventDefault();
    const centre = (el: Element) => {
      const r = el.getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2];
    };
    const [x, y] = centre(e.currentTarget);
    let best: HTMLButtonElement | null = null;
    let least = Number.POSITIVE_INFINITY;
    for (const el of map.current.querySelectorAll("button")) {
      const [bx, by] = centre(el);
      const along = (bx - x) * way[0] + (by - y) * way[1];
      const across = Math.abs((bx - x) * way[1]) + Math.abs((by - y) * way[0]);
      if (along > 20 && along + across * 3 < least) {
        least = along + across * 3;
        best = el;
      }
    }
    best?.focus();
    best?.click();
  };

  const underTheKnife = () => {
    setWheel(picked);
    document
      .getElementById("top")
      ?.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "start" });
  };

  return (
    <section className={s.counter} id="counter" aria-labelledby="cs-counter">
      <h2 id="cs-counter">Twelve on the counter, from a whisper to a shout</h2>
      <div className={s.mapRow}>
        <fieldset className={s.map} ref={map} aria-label="Cheeses by milk and strength">
          {milks.map((milk, i) => (
            <span key={milk} className={s.milk} style={place(i + 1, 0)}>
              {milk}
            </span>
          ))}
          {strengths.map((name, i) => (
            <span key={name} className={s.strength} style={place(0, i + 1)}>
              {name}
            </span>
          ))}
          {cheeses.map((c) => (
            <button
              key={c.id}
              type="button"
              className={s.cheese}
              style={place(milks.indexOf(c.milk) + 1, c.strength)}
              aria-pressed={c.id === picked}
              aria-label={`${c.name}, ${c.milk.toLowerCase()}, ${strengths[c.strength - 1].toLowerCase()}`}
              onClick={() => {
                setPicked(c.id);
                card.current?.scrollIntoView({
                  behavior: calm() ? "auto" : "smooth",
                  block: "nearest",
                });
              }}
              onKeyDown={onKeyDown}
            >
              <Wedge look={c.look} angle={44} />
              <span>{c.name}</span>
            </button>
          ))}
        </fieldset>
        <div className={s.card} ref={card} aria-live="polite">
          <h3>{cheese.name}</h3>
          <p>{cheese.text}</p>
          <dl>
            <div>
              <dt>Style</dt>
              <dd>{cheese.style}</dd>
            </div>
            <div>
              <dt>Milk</dt>
              <dd>
                {cheese.milk}, {cheese.raw ? "raw" : "pasteurised"}
              </dd>
            </div>
            <div>
              <dt>Rennet</dt>
              <dd>{cheese.veg ? "Vegetarian" : "Animal"}</dd>
            </div>
            <div>
              <dt>Age</dt>
              <dd>{cheese.age}</dd>
            </div>
            <div>
              <dt>100 g</dt>
              <dd>{pounds(priceOf(cheese, 100))}</dd>
            </div>
          </dl>
          <button type="button" className={s.button} onClick={underTheKnife}>
            Put it under the knife
          </button>
        </div>
      </div>
    </section>
  );
}
