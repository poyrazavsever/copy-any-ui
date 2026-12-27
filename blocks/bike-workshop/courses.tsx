"use client";

import { Check } from "lucide-react";
import { type FormEvent, useState } from "react";
import s from "./bike-workshop.module.css";
import { spoke } from "./drive";
import { ALL_FOUR, coursePrice, EVENING, evenings, pounds } from "./shop";

/** Four evenings, four sets of eight spokes. That is also the order a wheel is laced in. */
const sets = [0, 2, 1, 3].map((from) =>
  Array.from({ length: 8 }, (_, k) => {
    const p = spoke(from + k * 4, 294, 25);
    return { id: from + k * 4, d: `M${p.x2} ${p.y2}L${p.x1} ${p.y1}`, k };
  }),
);

export function Courses() {
  const [going, setGoing] = useState([true, false, false, true]);
  const [sent, setSent] = useState("");
  const count = going.filter(Boolean).length;
  const price = coursePrice(count);

  const send = (e: FormEvent) => {
    e.preventDefault();
    const days = evenings.filter((_, i) => going[i]).map((x) => x.date);
    const last = days.pop();
    setSent(`See you on ${days.length ? `${days.join(", ")} and ` : ""}${last} at 18.45.`);
  };

  return (
    <section className={s.courses} id="evenings" aria-labelledby="evenings-title">
      <svg className={s.lacing} viewBox="-342 -342 684 684" aria-hidden="true">
        <circle r="325" className={s.tyre} />
        <circle r="314" className={s.bead} />
        <circle r="302" className={s.rim} />
        <circle r="309.5" className={s.rimEdge} />
        <circle r="294" className={s.rimEdge} />
        {sets.map((set, i) => (
          <g key={set[0].id} data-in={going[i] || undefined}>
            {set.map((p) => (
              <path
                key={p.id}
                d={p.d}
                pathLength={1}
                style={{ transitionDelay: `${p.k * 35}ms` }}
              />
            ))}
          </g>
        ))}
        <circle r="31" className={s.flange} />
        <circle r="9" className={s.hubCore} />
      </svg>

      <form onSubmit={send}>
        <h2 id="evenings-title">Four Thursdays, one whole wheel</h2>
        <p>
          Six people, one stand each, tea included. {pounds(EVENING)} an evening or{" "}
          {pounds(ALL_FOUR)} for all four. Every evening puts in eight more spokes.
        </p>
        <fieldset>
          <legend className={s.srOnly}>Evenings</legend>
          {evenings.map((e, i) => (
            <label key={e.date}>
              <input
                type="checkbox"
                checked={going[i]}
                onChange={(x) => {
                  setGoing(going.map((g, k) => (k === i ? x.target.checked : g)));
                  setSent("");
                }}
              />
              <i>
                <Check aria-hidden="true" />
              </i>
              <span>
                <b>{e.title}</b>
                {e.text}
              </span>
              <time>{e.date}</time>
            </label>
          ))}
        </fieldset>
        <div className={s.coursePay}>
          <p aria-live="polite">
            {sent || (
              <>
                <strong>{pounds(price)}</strong> {count * 8} of 32 spokes
              </>
            )}
          </p>
          {!sent && (
            <button type="submit" className={s.button} disabled={!count}>
              Save my stand
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
