"use client";

import type { CSSProperties } from "react";
import { fromShade, TO, toShade, UPKEEP, upkeep, WEEKS } from "./plan";
import s from "./salon-colour.module.css";
import { useColour } from "./state";
import { Swatches } from "./swatches";

const weeks = Array.from({ length: WEEKS }, (_, i) => i + 1);

/** Weeks since the last visit before week w. */
const since = (w: number, visits: number[]) => w - Math.max(0, ...visits.filter((v) => v < w));

/** Hair grows about 3 mm a week, so each lock shows a little more of its own colour at the top. */
export function Upkeep() {
  const { from, to, setTo } = useColour();
  const own = fromShade(from);
  const goal = toShade(to);
  const { rootWeeks, glossWeeks, cost } = upkeep(to);

  return (
    <section className={s.upkeep} id="upkeep" aria-labelledby="upkeep-title">
      <div className={s.upkeepHead}>
        <h2 id="upkeep-title">The next 24 weeks</h2>
        <p>
          Hair grows about 3 mm a week. This is how {goal.name} on {own.name} hair wears, and when
          we would like to see you.
        </p>
      </div>
      <Swatches legend="Upkeep for" name="upkeep-to" options={TO} value={to} onPick={setTo} />
      <ol
        className={s.weeks}
        style={
          {
            "--own": own.tones[1],
            "--goal": goal.tones[2],
            "--pale": goal.tones[3],
          } as CSSProperties
        }
      >
        {weeks.map((w) => {
          let visit: string | undefined;
          if (rootWeeks.includes(w)) visit = "Roots";
          else if (glossWeeks.includes(w)) visit = "Gloss";
          const lock = {
            "--grown": since(w, rootWeeks),
            "--faded": since(w, [...rootWeeks, ...glossWeeks]),
          } as CSSProperties;
          return (
            <li key={w} data-visit={visit}>
              <i style={lock} aria-hidden="true" />
              <span>
                <span className={s.hidden}>Week </span>
                {w}
              </span>
              {visit && <b>{visit}</b>}
            </li>
          );
        })}
      </ol>
      <div className={s.upkeepSum}>
        <p>{UPKEEP[to].care}</p>
        <p>
          {rootWeeks.length} root visits
          {glossWeeks.length > 0 &&
            ` and ${glossWeeks.length} ${glossWeeks.length === 1 ? "gloss" : "glosses"}`}
          : <strong>£{cost}</strong> for short hair.
        </p>
      </div>
    </section>
  );
}
