"use client";

import { useState } from "react";
import { item, type Station, tableAt } from "./data";
import s from "./saas-pos.module.css";
import { useDay } from "./store";

const STATIONS: [Station, string][] = [
  ["bar", "Bar"],
  ["kitchen", "Kitchen"],
  ["counter", "Cake counter"],
];

/** The table on the till and the two after it. Change the bill above and the first row follows. */
export function Kitchen() {
  const [day] = useDay();
  const [made, setMade] = useState<string[]>(["1-flat"]);
  const rows = [0, 1, 2].map((n) => {
    const turn = day.turn + n;
    return { turn, name: tableAt(turn).name, lines: n ? tableAt(turn).lines : day.lines };
  });
  const toggle = (k: string) =>
    setMade((m) => (m.includes(k) ? m.filter((x) => x !== k) : [...m, k]));

  return (
    <section className={s.kitchen} id="kitchen" aria-labelledby="kitchen-title">
      <div className={s.kitchenHead}>
        <h2 id="kitchen-title">The kitchen has it before you turn round</h2>
        <p>
          The first row is the table on your till. Everybody sees only what they have to make. Tap a
          line when it is done.
        </p>
      </div>
      <div className={s.rail}>
        <div className={s.stations} aria-hidden="true">
          <span />
          {STATIONS.map(([id, label]) => (
            <span key={id}>{label}</span>
          ))}
        </div>
        {rows.map((r) => {
          const ready =
            r.lines.length > 0 && r.lines.every((l) => made.includes(`${r.turn}-${l.id}`));
          return (
            <article key={r.turn} className={s.ticket} data-ready={ready || undefined}>
              <h3>
                {r.name.replace("Table ", "")}
                <span aria-live="polite">{ready ? "Take it out" : ""}</span>
              </h3>
              {STATIONS.map(([id, label]) => {
                const lines = r.lines.filter((l) => item(l.id).at === id);
                return (
                  <div key={id} className={s.cell} data-empty={!lines.length || undefined}>
                    <h4>{label}</h4>
                    {lines.map((l) => {
                      const k = `${r.turn}-${l.id}`;
                      return (
                        <button
                          key={l.id}
                          type="button"
                          aria-pressed={made.includes(k)}
                          onClick={() => toggle(k)}
                        >
                          <b>{l.qty}</b>
                          <span>
                            <span className={s.dish}>{item(l.id).name}</span>
                            {l.note && <em>{l.note}</em>}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </article>
          );
        })}
      </div>
    </section>
  );
}
