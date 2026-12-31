"use client";

import type { CSSProperties } from "react";
import s from "./dog-food.module.css";
import { useDog } from "./store";

const NEW = [25, 25, 50, 50, 75, 75, 100].map((share, i) => ({ share, day: `Day ${i + 1}` }));

/** Seven days from the old food to the new one, in grams for the dog above. */
export function Switch() {
  const { grams, called } = useDog();
  return (
    <section className={s.switch} aria-labelledby="switch-title">
      <h2 id="switch-title">Seven days to change over</h2>
      <p className={s.switchText}>
        A new food all at once upsets most stomachs. Mix it in, a little more every second day. For{" "}
        {called} that is {grams} g in all, split like this.
      </p>
      <ol className={s.week}>
        {NEW.map(({ share, day }) => {
          const fresh = Math.round((grams * share) / 100);
          return (
            <li key={day}>
              <div className={s.day} style={{ "--share": share } as CSSProperties}>
                <span className={s.old}>{grams - fresh > 0 ? `${grams - fresh} g` : ""}</span>
                <span className={s.fresh}>{fresh} g</span>
              </div>
              {day}
            </li>
          );
        })}
      </ol>
      <p className={s.key}>
        <span className={s.keyOld}>Old food</span>
        <span className={s.keyNew}>Wagstow</span>
      </p>
    </section>
  );
}
