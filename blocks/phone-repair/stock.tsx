"use client";

import { type CSSProperties, useState } from "react";
import { STOCK } from "./data";
import s from "./phone-repair.module.css";

/** Each row is a battery: the lime reaches as far as the cell still charges. */
export function Stock() {
  const [held, setHeld] = useState<string | null>(null);
  return (
    <section className={s.stock} id="phones" aria-labelledby="stock-title">
      <div className={s.stockHead}>
        <h2 id="stock-title">Repaired here, for sale here</h2>
        <p>
          The lime shows battery health: how much charge the cell holds compared with new. Every
          phone is wiped, unlocked and guaranteed for 12 months.
        </p>
      </div>
      <ul>
        {STOCK.map((p) => (
          <li key={p.name} style={{ "--health": `${p.health}%` } as CSSProperties}>
            <h3>{p.name}</h3>
            <p className={s.spec}>
              {p.year}, {p.size}
              <span>{p.work}</span>
            </p>
            <p className={s.health}>
              {p.health}%<span className={s.hidden}> battery health</span>
            </p>
            <p className={s.cost}>£{p.price}</p>
            <button
              type="button"
              aria-pressed={held === p.name}
              aria-label={`Hold the ${p.name}`}
              onClick={() => setHeld(held === p.name ? null : p.name)}
            >
              {held === p.name ? "Held" : "Hold it"}
            </button>
          </li>
        ))}
      </ul>
      <p className={s.heldNote} role="status">
        {held
          ? `The ${held} waits behind the counter until we close on the next open day. Ask for it by name.`
          : "Hold one and it stays behind the counter until the end of the next open day."}
      </p>
    </section>
  );
}
