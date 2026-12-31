"use client";

import { useState } from "react";
import s from "./meal-box.module.css";

const weeks = ["7 March", "14 March", "21 March", "28 March"];

/** Four coming Sundays, each one can be skipped on its own. */
export function Pause() {
  const [off, setOff] = useState<string[]>(["21 March"]);
  const coming = weeks.length - off.length;
  return (
    <div className={s.pause}>
      <ul>
        {weeks.map((w) => {
          const on = !off.includes(w);
          return (
            <li key={w}>
              <button
                type="button"
                role="switch"
                aria-checked={on}
                aria-label={`Box on Sunday ${w}`}
                onClick={() => setOff(on ? [...off, w] : off.filter((x) => x !== w))}
              >
                <b>{w}</b>
                <span>{on ? "Box comes" : "Skipped"}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <p aria-live="polite">
        {coming === 0
          ? "No boxes in March. You pay nothing."
          : `${coming} ${coming === 1 ? "box" : "boxes"} in March. You pay for ${coming === 1 ? "that one" : `those ${coming}`} only.`}
      </p>
    </div>
  );
}
