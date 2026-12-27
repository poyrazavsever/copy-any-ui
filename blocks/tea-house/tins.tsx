"use client";

import { Check, Plus } from "lucide-react";
import { type CSSProperties, useState } from "react";
import { cupsIn, POST_FREE, pounds, type Size, tins } from "./shop";
import { useHouse } from "./store";
import s from "./tea-house.module.css";
import { teaById, teaColour } from "./teas";

const sizes: Size[] = [50, 100];

export function Tins() {
  const { put, lines } = useHouse();
  const [size, setSize] = useState<Size>(100);
  const [last, setLast] = useState("");

  return (
    <section className={s.tins} id="tins" aria-labelledby="tins-title">
      <div className={s.tinsHead}>
        <h2 id="tins-title">Take a tin home</h2>
        <div>
          <p>Posted from Bath, free from {pounds(POST_FREE)}.</p>
          <fieldset className={s.sizes}>
            <legend className={s.hidden}>Size of the tins</legend>
            {sizes.map((g) => (
              <label key={g}>
                <input type="radio" name="size" checked={g === size} onChange={() => setSize(g)} />
                <span>{g} g</span>
              </label>
            ))}
          </fieldset>
        </div>
      </div>
      <ul className={s.shelf}>
        {tins.map((tin) => {
          const tea = teaById(tin.tea);
          const n = lines.find((l) => l.tea === tin.tea && l.size === size)?.count ?? 0;
          return (
            <li key={tin.tea}>
              <div
                className={s.tin}
                data-size={size}
                data-pale={tea.dye[1] < 0.4 || undefined}
                style={{ "--tea": teaColour(tea, 1.15) } as CSSProperties}
                aria-hidden="true"
              >
                <i />
                <div>
                  <span>{tea.name.split(" ")[0]}</span>
                </div>
              </div>
              <h3>{tea.name}</h3>
              <p>About {cupsIn(size, tea.grams)} cups</p>
              <button
                type="button"
                onClick={() => {
                  put(tin.tea, size, 1);
                  setLast(`${tea.name}, ${size} g, is in the basket.`);
                }}
                aria-label={`Add ${tea.name}, ${size} g, ${pounds(tin.prices[size])}`}
              >
                <b>{pounds(tin.prices[size])}</b>
                <span data-in={n > 0 || undefined}>
                  {n ? <Check aria-hidden="true" /> : <Plus aria-hidden="true" />}
                  {n ? `${n} in` : "Add"}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className={s.hidden} role="status">
        {last}
      </p>
    </section>
  );
}
