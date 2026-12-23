"use client";

import { ArrowRight, Plus } from "lucide-react";
import { useState } from "react";
import { euro, rooms } from "./data";
import s from "./furniture.module.css";
import { useAdd } from "./shop";

export function Rooms() {
  const add = useAdd();
  const [open, setOpen] = useState<string | null>(null);

  return (
    <ul className={s.rooms}>
      {rooms.map((r) => {
        const on = open === r.id;
        return (
          <li key={r.id} data-open={on || undefined}>
            <div className={s.photo}>
              {/* biome-ignore lint/performance/noImgElement: static local webp at display size */}
              <img
                src={`/blocks/furniture/${r.id}.webp`}
                alt={r.alt}
                width={800}
                height={930}
                loading="lazy"
              />
              <ul id={`pieces-${r.id}`} className={s.pieces} inert={!on}>
                {r.pieces.map((p) => (
                  <li key={p.name}>
                    <span>
                      <strong>{p.name}</strong>
                      {p.size}, {euro(p.price)}
                    </span>
                    <button
                      type="button"
                      aria-label={`Add ${p.name} to cart`}
                      onClick={() => add({ name: p.name, note: p.size, price: p.price })}
                    >
                      <Plus aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div className={s.roomFoot}>
              <h3>{r.name}</h3>
              <button
                type="button"
                className={`${s.pill} ${s.small}`}
                aria-expanded={on}
                aria-controls={`pieces-${r.id}`}
                aria-label={on ? `Close ${r.name}` : `Shop ${r.name}`}
                onClick={() => setOpen(on ? null : r.id)}
              >
                {on ? "Close" : "Shop"}
                <ArrowRight aria-hidden />
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
