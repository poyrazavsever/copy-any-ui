"use client";

import { Check, Plus } from "lucide-react";
import { useState } from "react";
import s from "./backpack-shop.module.css";
import { Bag } from "./bag";
import { PARTS, type PartId, pounds } from "./data";
import { useShop } from "./shop";

export function Parts() {
  const { lines, add } = useShop();
  const [hot, setHot] = useState<PartId>("buckle");

  return (
    <section className={s.parts} id="parts" aria-labelledby="parts-title">
      <h2 id="parts-title">Six parts wear out. You can buy all six.</h2>
      <div className={s.partsBag}>
        <Bag hot={hot} />
      </div>
      <ul>
        {PARTS.map((p) => {
          const qty = lines.find((l) => l.id === p.id)?.qty ?? 0;
          return (
            <li key={p.id} data-hot={hot === p.id} onPointerEnter={() => setHot(p.id)}>
              <button
                type="button"
                className={s.partName}
                aria-pressed={hot === p.id}
                onClick={() => setHot(p.id)}
                onFocus={() => setHot(p.id)}
              >
                <span>{p.name}</span>
                <b>{pounds(p.price)}</b>
              </button>
              <p>{p.how}</p>
              <button
                type="button"
                className={s.addPart}
                aria-label={`Add ${p.name}, ${pounds(p.price)}, to the basket`}
                onFocus={() => setHot(p.id)}
                onClick={() => {
                  setHot(p.id);
                  add({ id: p.id, name: p.name, detail: "Spare part", price: p.price, qty: 1 });
                }}
              >
                {qty ? (
                  <Check size={18} aria-hidden="true" />
                ) : (
                  <Plus size={18} aria-hidden="true" />
                )}
                <span role="status">{qty ? `${qty} in basket` : "Add"}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
