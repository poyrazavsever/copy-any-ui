"use client";

import { type CSSProperties, type ReactNode, useState } from "react";
import { type PlantName, plants } from "./plants";
import s from "./values.module.css";

export type Value = { plant: PlantName; name: string; text: string };

export function Garden({ values, children }: { values: Value[]; children: ReactNode }) {
  // One plant is always up. `tended` says whether someone is on it, which is when the rest step back.
  const [grown, setGrown] = useState(0);
  const [tended, setTended] = useState(false);

  return (
    <div className={s.page} data-tint={tended ? grown : undefined}>
      <div className={s.head}>{children}</div>
      <ul className={s.grid}>
        {values.map((v, i) => {
          const plant = plants[v.plant];
          const up = grown === i;
          const tend = () => {
            setGrown(i);
            setTended(true);
          };
          return (
            <li
              key={v.name}
              className={s.value}
              data-up={up || undefined}
              data-back={(tended && !up) || undefined}
              onPointerEnter={(e) => e.pointerType === "mouse" && tend()}
              onPointerLeave={(e) => e.pointerType === "mouse" && setTended(false)}
            >
              <h3 className={s.name}>
                <button
                  type="button"
                  aria-pressed={up}
                  onFocus={(e) => e.currentTarget.matches(":focus-visible") && tend()}
                  onBlur={() => setTended(false)}
                  onClick={() => {
                    // A second tap lets the others come forward again.
                    setTended(!(up && tended) || matchMedia("(hover: hover)").matches);
                    setGrown(i);
                  }}
                >
                  {v.name}
                </button>
              </h3>
              <svg className={s.plant} viewBox="0 0 140 190" aria-hidden="true">
                <g className={s.sprout}>
                  <path d="M70 190C70 182 71 176 70 170" />
                  <path d="M70 172C62 172 55 168 53 159C62 158 69 163 70 172" />
                  <path d="M70 172C78 172 85 167 87 158C78 157 71 163 70 172" />
                </g>
                <path className={s.stem} d={plant.stem} pathLength={1} />
                {plant.parts.map((p) => (
                  <path
                    key={p.d}
                    className={s.part}
                    d={p.d}
                    style={
                      {
                        transformOrigin: `${p.at[0]}px ${p.at[1]}px`,
                        "--when": Math.round(p.when * 100) / 100,
                      } as CSSProperties
                    }
                  />
                ))}
              </svg>
              <p className={s.text}>{v.text}</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
