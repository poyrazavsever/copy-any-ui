"use client";

import { lit, onColour, paint } from "./data";
import s from "./house-painter.module.css";
import { usePaint } from "./paint-pot";

const SIDES = [
  { id: "north", name: "North", tint: "#d9e4f2" },
  { id: "south", name: "South", tint: "#fff0d2" },
] as const;

/** The same paint in two rooms, and two colours from the card to put beside it. */
export function TwoLights() {
  const { walls, brush } = usePaint();
  return (
    <section className={s.lights} id="light" aria-labelledby="lights-title">
      <h2 id="lights-title">{walls.name}, in two rooms</h2>
      <div className={s.rooms}>
        {SIDES.map((side) => {
          const seen = lit(walls.hex, side.tint);
          return (
            <div key={side.id} style={{ background: seen, color: onColour(seen) }}>
              <h3>{side.name}</h3>
              <p>{walls[side.id]}</p>
            </div>
          );
        })}
      </div>
      <div className={s.beside}>
        <p>Good beside it, on the woodwork or in the next room:</p>
        {walls.beside.map((id) => {
          const p = paint(id);
          return (
            <button
              key={id}
              type="button"
              style={{ background: p.hex, color: onColour(p.hex) }}
              onClick={() => brush("walls", id)}
            >
              {p.name}
              <span>Paint the page with it</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
