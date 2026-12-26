"use client";

import { Minus, Plus } from "lucide-react";
import type { CSSProperties } from "react";
import { Dish } from "./dishes";
import { type DishId, dishes } from "./journey";
import s from "./night-train.module.css";
import { useTrip } from "./trip";

/** Where each dish lands on the table: middle and width in percent, and how it is turned. */
const spots: Record<DishId, [x: number, y: number, w: number, a: number]> = {
  soup: [27, 21, 42, -8],
  trout: [72, 28, 50, 5],
  dumplings: [28, 55, 46, 12],
  pears: [75, 69, 38, -6],
  cocoa: [55, 90, 27, 14],
  breakfast: [22, 88, 33, -5],
};

export function Diner() {
  const { dishes: order, dish } = useTrip();
  const count = dishes.reduce((n, d) => n + (order[d.id] ?? 0), 0);
  const sum = dishes.reduce((n, d) => n + d.price * (order[d.id] ?? 0), 0);

  return (
    <section className={s.diner} id="dinner" aria-labelledby="dinner-title">
      <div className={s.table} aria-hidden="true">
        {dishes.map((d) => {
          const [x, y, w, a] = spots[d.id];
          const n = order[d.id] ?? 0;
          return (
            <div
              key={d.id}
              className={s.dish}
              data-on={n > 0}
              style={
                {
                  "--x": `${x}%`,
                  "--y": `${y}%`,
                  "--w": `${w}%`,
                  "--a": `${a}deg`,
                } as CSSProperties
              }
            >
              <Dish id={d.id} />
              {n > 0 && <b>{n}</b>}
            </div>
          );
        })}
      </div>

      <div className={s.menu}>
        <h2 id="dinner-title">Dinner starts after Fennick</h2>
        <ul>
          {dishes.map((d) => {
            const n = order[d.id] ?? 0;
            return (
              <li key={d.id}>
                <div>
                  <h3>{d.name}</h3>
                  <p>
                    {d.what}.{" "}
                    <span className={s.when}>
                      {d.from} to {d.to}
                    </span>
                  </p>
                </div>
                <b>€{d.price}</b>
                <div className={s.count}>
                  <button
                    type="button"
                    disabled={!n}
                    aria-label={`One ${d.name} less`}
                    onClick={() => dish(d.id, -1)}
                  >
                    <Minus aria-hidden />
                  </button>
                  <output aria-label={`${d.name} ordered`}>{n}</output>
                  <button
                    type="button"
                    disabled={n === 6}
                    aria-label={`One ${d.name} more`}
                    onClick={() => dish(d.id, 1)}
                  >
                    <Plus aria-hidden />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
        <p className={s.sum} role="status">
          {count
            ? `${count} ${count === 1 ? "dish" : "dishes"}, €${sum}, added to your ticket`
            : "Order now or on board. The table is yours either way."}
        </p>
      </div>
    </section>
  );
}
