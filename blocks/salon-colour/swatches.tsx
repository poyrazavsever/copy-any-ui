"use client";

import type { CSSProperties } from "react";
import type { Shade } from "./plan";
import s from "./salon-colour.module.css";

export const toneVars = (tones: Shade["tones"]) =>
  ({
    "--t0": tones[0],
    "--t1": tones[1],
    "--t2": tones[2],
    "--t3": tones[3],
  }) as CSSProperties;

/** A row of hair locks to pick from. Native radios, so arrow keys work. */
export function Swatches<T extends string>({
  legend,
  name,
  options,
  value,
  onPick,
}: {
  legend: string;
  name: string;
  options: (Shade & { id: T })[];
  value: T;
  onPick: (id: T) => void;
}) {
  return (
    <fieldset className={s.swatches}>
      <legend>{legend}</legend>
      <div>
        {options.map((o) => (
          <label key={o.id} style={toneVars(o.tones)}>
            <input
              type="radio"
              name={name}
              value={o.id}
              checked={value === o.id}
              onChange={() => onPick(o.id)}
            />
            <svg viewBox="0 0 60 64" aria-hidden="true">
              <use href="#sc-lock" />
            </svg>
            <span>{o.name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
