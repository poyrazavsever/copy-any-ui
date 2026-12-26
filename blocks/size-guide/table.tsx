"use client";

import { useEffect, useRef } from "react";
import s from "./size-guide.module.css";
import { type Garment, inUnit, range, type Unit } from "./sizes";

type Props = {
  garment: Garment;
  size: number;
  unit: Unit;
  setUnit: (u: Unit) => void;
  pick: (i: number) => void;
};

export function Table({ garment: g, size, unit, setUnit, pick }: Props) {
  const span = (i: number) => {
    const [a, b] = range(g, i);
    return `${inUnit(a, unit)}–${inUnit(b, unit)}`;
  };
  /* On a narrow screen the row scrolls to the chosen size, but never moves the page. */
  const row = useRef<HTMLElement>(null);
  useEffect(() => {
    const box = row.current;
    const cell = box?.querySelectorAll("thead th")[size] as HTMLElement | undefined;
    if (!box || !cell || box.scrollWidth <= box.clientWidth) return;
    const head = box.querySelector("tbody th") as HTMLElement;
    const room = box.clientWidth - head.offsetWidth;
    const left = cell.offsetLeft - head.offsetWidth - (room - cell.offsetWidth) / 2;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.scrollTo({ left, behavior: still ? "auto" : "smooth" });
  }, [size]);
  return (
    <div className={s.chart}>
      <div className={s.chartHead}>
        <h3>Every {g.name.toLowerCase()} size</h3>
        <fieldset className={s.units}>
          <legend className={s.hidden}>Units</legend>
          {(["cm", "in"] as const).map((u) => (
            <label key={u}>
              <input
                type="radio"
                name="size-guide-unit"
                checked={unit === u}
                onChange={() => setUnit(u)}
              />
              <span>{u === "cm" ? "Centimetres" : "Inches"}</span>
            </label>
          ))}
        </fieldset>
      </div>
      <section
        ref={row}
        className={s.scroll}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a row that scrolls must be reachable by keyboard
        tabIndex={0}
        aria-label={`Size table, ${g.name.toLowerCase()}`}
      >
        <table>
          <thead>
            <tr>
              <td />
              {g.sizes.map((name, i) => (
                <th key={name} scope="col" data-on={i === size}>
                  <button type="button" aria-pressed={i === size} onClick={() => pick(i)}>
                    {name}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Fits your {g.round}</th>
              {g.sizes.map((name, i) => (
                <td key={name} data-on={i === size}>
                  {span(i)}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row">{g.name === "Trousers" ? "Waistband" : `${g.name} at the chest`}</th>
              {g.made.map((v, i) => (
                <td key={g.sizes[i]} data-on={i === size}>
                  {inUnit(v, unit)}
                </td>
              ))}
            </tr>
            {g.rows.map((r) => (
              <tr key={r.name}>
                <th scope="row">{r.name}</th>
                {r.values.map((v, i) => (
                  <td key={g.sizes[i]} data-on={i === size}>
                    {inUnit(v, unit)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
