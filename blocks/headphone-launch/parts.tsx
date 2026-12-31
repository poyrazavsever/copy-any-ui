"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { useShop } from "./bag";
import s from "./headphone-launch.module.css";
import { finishes, LIGHT, parts } from "./shop";

export function Parts() {
  const { finish, add } = useShop();
  const [on, setOn] = useState("battery");
  return (
    <section className={s.parts} id="parts" aria-labelledby="parts-title">
      <div className={s.opened}>
        {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
        <img src={finishes[finish].src} alt="" width={1240} height={1447} loading="lazy" />
        {parts.map((p, i) => (
          <button
            key={p.id}
            type="button"
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
            aria-label={`Show ${p.name}`}
            aria-pressed={on === p.id}
            onClick={() => setOn(p.id)}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <div>
        <h2 id="parts-title">Five parts you can change yourself</h2>
        <ol>
          {parts.map((p, i) => (
            <li key={p.id} data-on={on === p.id || undefined} onPointerEnter={() => setOn(p.id)}>
              <span className={s.nr}>{i + 1}</span>
              <h3>{p.name}</h3>
              <p>{p.note}</p>
              <strong>£{p.price}</strong>
              <button
                type="button"
                aria-label={`Put in bag: ${p.name}`}
                onClick={() => add({ id: p.id, name: p.name, price: p.price })}
              >
                <Plus aria-hidden="true" />
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function LightButton() {
  const { add } = useShop();
  return (
    <button
      type="button"
      className={s.solid}
      onClick={() => add({ id: "light", name: "Hollo Light, black", price: LIGHT })}
    >
      Put the Light in bag
    </button>
  );
}
