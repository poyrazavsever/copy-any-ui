"use client";

import { CakeDrawing, stillFrame } from "./cake-drawing";
import { type Cake, MADE, pounds, priceOf, stackFor } from "./cakes";
import s from "./patisserie-cake.module.css";
import { useShop } from "./shop";

/** All six share one scale, so a cake for ten really is that much smaller than one for 115. */
export function MadeBefore() {
  const { change } = useShop();
  const load = (cake: Cake) => {
    change(cake);
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    document
      .getElementById("maker-title")
      ?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
  };

  return (
    <section className={s.made} id="cakes" aria-labelledby="made-title">
      <header>
        <h2 id="made-title">Six that left the shop</h2>
        <p>Drawn to one scale. Pick one and it goes on the stand above, ready to change.</p>
      </header>
      <ul>
        {MADE.map(({ title, note, cake }, i) => {
          const high = stackFor(cake.people).length * 104 + (cake.words ? 74 : 34);
          return (
            <li key={title}>
              <button type="button" onClick={() => load(cake)}>
                <svg viewBox={`-206 ${-high} 412 ${high + 70}`} aria-hidden="true">
                  <CakeDrawing
                    id={`made-${i}`}
                    frame={stillFrame(cake, 0, 1)}
                    words={cake.words}
                    lettering={s.lettering}
                  />
                </svg>
                <b>{title}</b>
                <span>{note}</span>
                <span className={s.figures}>
                  {cake.people} people, {pounds(priceOf(cake))}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
