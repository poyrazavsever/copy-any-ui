"use client";

import type { CSSProperties } from "react";
import { useShop } from "./bag";
import s from "./greengrocer-season.module.css";
import { MONTHS, PRODUCE, PRODUCE_IDS, type Produce } from "./shop";

type Run = { from: number; to: number; kind: "picked" | "kept" };

/** Neighbouring months joined into bars, January to December. */
function runs(months: number[] | undefined, kind: Run["kind"]): Run[] {
  const out: Run[] = [];
  for (const m of [...(months ?? [])].sort((a, b) => a - b)) {
    const last = out.at(-1);
    if (last && last.to === m - 1) last.to = m;
    else out.push({ from: m, to: m, kind });
  }
  return out;
}

/** Months are listed in the order they happen, so the first and last make the sentence. */
const span = (months: number[]) =>
  months.length === 12
    ? "all year"
    : `${MONTHS[months[0] - 1]} to ${MONTHS[months[months.length - 1] - 1]}`;

const HALVES = [PRODUCE_IDS.slice(0, 14), PRODUCE_IDS.slice(14)];

export function Year() {
  const { month } = useShop();
  return (
    <section className={s.year} id="year" aria-labelledby="year-title">
      <div className={s.yearHead}>
        <h2 id="year-title">The whole year on one sheet</h2>
        <p className={s.key}>
          <span>
            <i /> Picked
          </span>
          <span>
            <i data-kept="" /> From the cold store
          </span>
        </p>
      </div>
      <div className={s.sheet} style={{ "--m": month } as CSSProperties}>
        {HALVES.map((ids) => (
          <div className={s.half} key={ids[0]}>
            <ol className={s.letters} aria-hidden="true">
              {MONTHS.map((m, i) => (
                <li key={m} data-on={i === month || undefined}>
                  {m[0]}
                </li>
              ))}
            </ol>
            <ul>
              {ids.map((id) => {
                const p: Produce = PRODUCE[id];
                return (
                  <li key={id}>
                    <span>{p.name}</span>
                    <span className={s.hidden}>
                      picked {span(p.picked)}
                      {p.kept ? `, from the cold store ${span(p.kept)}` : ""}
                    </span>
                    <span className={s.bars} aria-hidden="true">
                      {[...runs(p.picked, "picked"), ...runs(p.kept, "kept")].map((r) => (
                        <i
                          key={`${r.kind}${r.from}`}
                          data-kept={r.kind === "kept" || undefined}
                          style={{ gridColumn: `${r.from} / ${r.to + 1}`, background: p.color }}
                        />
                      ))}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
