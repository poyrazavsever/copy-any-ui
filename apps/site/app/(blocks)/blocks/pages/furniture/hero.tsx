"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Chair } from "./chair";
import { type ChairId, chairs, euro, type Fabric, fabrics } from "./data";
import s from "./furniture.module.css";
import { useAdd } from "./shop";
import { SoftWord, type SoftWordHandle } from "./soft-word";

const FALL = 430;

export function Hero() {
  const add = useAdd();
  const [on, setOn] = useState<ChairId>("pod");
  const [waiting, setWaiting] = useState<ChairId[]>(["block", "tub", "loaf"]);
  const [dressed, setDressed] = useState<Record<ChairId, Fabric>>(
    () => Object.fromEntries(chairs.map((c) => [c.id, c.fabric])) as Record<ChairId, Fabric>,
  );
  const word = useRef<SoftWordHandle>(null);
  const stage = useRef<HTMLDivElement>(null);
  const fresh = useRef(false);
  const chair = chairs.find((c) => c.id === on) ?? chairs[0];
  const fabric = fabrics.find((f) => f.id === dressed[on]) ?? fabrics[0];

  const swap = (id: ChairId) => {
    fresh.current = true;
    setWaiting((w) => w.map((x) => (x === id ? on : x)));
    setOn(id);
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: replay the fall for each new chair
  useLayoutEffect(() => {
    const el = stage.current;
    if (!el || !fresh.current) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const solid = el.querySelector(`.${s.solid}`);
    const cast = el.querySelector(`.${s.cast}`);
    if (!solid || !cast) return;
    const land = FALL / (FALL + 620);
    const a = solid.animate(
      [
        {
          transform: "translateY(-118%) rotate(-3deg)",
          easing: "cubic-bezier(0.5, 0, 0.9, 0.55)",
        },
        {
          transform: "translateY(0) rotate(0deg)",
          offset: land,
          easing: "cubic-bezier(0.2, 0.7, 0.4, 1)",
        },
        {
          transform: "scale(1.045, 0.9)",
          offset: land + 0.1,
          easing: "cubic-bezier(0.4, 0, 0.3, 1)",
        },
        {
          transform: "scale(0.985, 1.025)",
          offset: land + 0.28,
          easing: "cubic-bezier(0.4, 0, 0.4, 1)",
        },
        { transform: "scale(1.006, 0.992)", offset: land + 0.44, easing: "ease-in-out" },
        { transform: "none" },
      ],
      { duration: FALL + 620 },
    );
    const b = cast.animate(
      [
        { opacity: 0, transform: "scale(0.7)", easing: "cubic-bezier(0.6, 0, 0.9, 0.6)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: FALL },
    );
    const t = setTimeout(() => word.current?.thump(), FALL - 15);
    return () => {
      clearTimeout(t);
      a.cancel();
      b.cancel();
    };
  }, [on]);

  return (
    <section id="top" className={s.hero} aria-labelledby="hero-title">
      <h1 id="hero-title" className={s.sr}>
        Plump furniture
      </h1>
      <div ref={stage} className={s.stage}>
        <Chair
          key={on}
          id={on}
          tone={dressed[on]}
          eager
          alt={`${chair.name} armchair in ${fabric.name.toLowerCase()}`}
        />
        <SoftWord ref={word} />
      </div>

      <div className={s.side}>
        <ul className={s.thumbs}>
          {waiting.map((id) => {
            const c = chairs.find((x) => x.id === id) ?? chairs[0];
            return (
              <li key={id}>
                <button type="button" onClick={() => swap(id)} aria-label={`Show ${c.name}`}>
                  <span className={s.tile}>
                    <Chair id={id} tone={dressed[id]} eager />
                  </span>
                  {c.name}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className={s.dress}>
        <p>
          <strong>{chair.name}</strong> in {fabric.name.toLowerCase()}
        </p>
        <fieldset>
          <legend className={s.sr}>Fabric</legend>
          {fabrics.map((f) => (
            <label key={f.id} data-tone={f.id} title={f.name}>
              <input
                type="radio"
                name="fabric"
                aria-label={f.name}
                checked={dressed[on] === f.id}
                onChange={() => setDressed((d) => ({ ...d, [on]: f.id }))}
              />
            </label>
          ))}
        </fieldset>
        <button
          type="button"
          className={s.pill}
          onClick={() => add({ name: chair.name, note: fabric.name, price: chair.price })}
        >
          Add to cart, {euro(chair.price)}
        </button>
      </div>
    </section>
  );
}
