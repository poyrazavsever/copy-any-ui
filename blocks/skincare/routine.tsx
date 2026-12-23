"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { useAdd } from "./bag";
import { products } from "./data";
import s from "./skincare.module.css";

const words = ["none", "one", "two", "three"];

export function Routine() {
  const add = useAdd();
  const [picked, setPicked] = useState<string[]>(["cleanser", "cream"]);
  const set = products.filter((p) => picked.includes(p.id));
  const full = set.length === 3;
  const sum = set.reduce((n, p) => n + p.price, 0);
  const price = full ? Math.round(sum * 0.85) : sum;
  const minutes = set.reduce((n, p) => n + p.minutes, 0);

  /** A fourth pick replaces the oldest one. */
  const toggle = (id: string) =>
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id].slice(-3)));

  return (
    <section id="routine" className={s.routine} aria-labelledby="routine-title">
      <div className={s.wrap}>
        <div className={s.routineTop}>
          <h2 id="routine-title">
            Pick three.
            <br />
            Three is plenty.
          </h2>
          <p>
            Any three make a routine, and the set costs 15% less. We put them in the order they go
            on.
          </p>
        </div>
        <ul className={s.shelf}>
          {products.map((p) => {
            const on = picked.includes(p.id);
            return (
              <li key={p.id}>
                <button type="button" aria-pressed={on} onClick={() => toggle(p.id)}>
                  <span className={s.stand}>
                    {/* biome-ignore lint/performance/noImgElement: static local webp at display size */}
                    <img
                      src={`/blocks/skincare/${p.id}.webp`}
                      alt=""
                      width={560}
                      height={560}
                      loading="lazy"
                    />
                    <i aria-hidden>
                      <Check />
                    </i>
                  </span>
                  <strong>{p.name}</strong>
                  <span>
                    {p.size}, €{p.price}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className={s.sum}>
          <ol aria-label="Your routine, in order">
            {[0, 1, 2].map((i) => {
              const p = set[i];
              return (
                <li key={p?.id ?? `free-${i}`} data-free={!p || undefined}>
                  <b>{i + 1}</b>
                  {p ? (
                    <span>
                      <strong>{p.name}</strong>
                      {p.does}
                    </span>
                  ) : (
                    <span>Your pick</span>
                  )}
                </li>
              );
            })}
          </ol>
          <div>
            <p aria-live="polite">
              {set.length === 0
                ? "Nothing yet. Also a routine."
                : `${minutes} ${minutes === 1 ? "minute" : "minutes"} a night, ${words[set.length]} ${set.length === 1 ? "thing" : "things"} on the shelf.`}
            </p>
            <button
              type="button"
              className={s.pill}
              disabled={!set.length}
              onClick={() =>
                add({
                  name: full ? "Routine of three" : set.map((p) => p.name).join(" and "),
                  what: full
                    ? set.map((p) => p.name).join(", ")
                    : set.map((p) => p.size).join(", "),
                  price,
                })
              }
            >
              {full
                ? `Add the set, €${price}`
                : set.length
                  ? `Add to bag, €${price}`
                  : "Add to bag"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
