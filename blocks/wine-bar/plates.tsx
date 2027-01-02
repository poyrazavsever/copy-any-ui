"use client";

import { Check, Plus } from "lucide-react";
import { useState } from "react";
import { useBar } from "./shop";
import s from "./wine-bar.module.css";
import { plates, pounds, wines } from "./wines";

export function Plates() {
  const { picked } = useBar();
  const wine = wines[picked];
  const [chosen, setChosen] = useState<string[]>(["loaf", "ham"]);
  const sum = plates.reduce((all, p) => all + (chosen.includes(p.id) ? p.pence : 0), wine.glass);
  const toggle = (id: string) =>
    setChosen((old) => (old.includes(id) ? old.filter((x) => x !== id) : [...old, id]));

  return (
    <section className={s.plates} id="plates" aria-labelledby="wb-plates">
      {/* biome-ignore lint/performance/noImgElement: plain local webp */}
      <img
        className={s.loaf}
        src="/blocks/wine-bar/loaf.webp"
        alt="A round brown loaf with a floury crust"
        width={560}
        height={424}
        loading="lazy"
      />
      <div className={s.menu}>
        <h2 id="wb-plates">Small plates, big loaf</h2>
        <p>
          You have {wine.short} in your glass. The plates marked in red go best with it, and any
          other is fine too.
        </p>
        <ul>
          {plates.map((p) => {
            const on = chosen.includes(p.id);
            return (
              <li key={p.id}>
                <button type="button" aria-pressed={on} onClick={() => toggle(p.id)}>
                  <span className={s.tick}>
                    {on ? <Check aria-hidden="true" /> : <Plus aria-hidden="true" />}
                  </span>
                  <span>
                    <b>{p.name}</b>
                    {p.what}
                    {p.suits.includes(wine.id) && <em>Good with {wine.short}</em>}
                  </span>
                  <span className={s.sum}>{pounds(p.pence)}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className={s.bill} aria-live="polite">
          <span>
            One glass of {wine.short}
            {chosen.length > 0 &&
              ` and ${chosen.length === 1 ? "one plate" : `${chosen.length} plates`}`}
          </span>
          <b>{pounds(sum)}</b>
        </p>
      </div>
    </section>
  );
}
