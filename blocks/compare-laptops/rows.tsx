"use client";

import { ChevronDown } from "lucide-react";
import { type CSSProperties, useLayoutEffect, useRef } from "react";
import s from "./compare-laptops.module.css";
import { FACTS, type FactId, LAPTOPS } from "./data";
import { bestOf, orderOf, words } from "./judge";
import type { CompareState } from "./use-compare";

const LIST = new Intl.ListFormat("en-GB");

/** Lit keyboard becomes lit keyboard, Wi-Fi stays. */
const small = (name: string) => (/^[A-Z][a-z ]+$/.test(name) ? name.toLowerCase() : name);

/** When the order changes, each row glides from its old place to the new one. */
function useGlide(order: string) {
  const box = useRef<HTMLDivElement>(null);
  const tops = useRef(new Map<string, number>());
  // biome-ignore lint/correctness/useExhaustiveDependencies: the order is what moves the rows
  useLayoutEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const before = tops.current;
    const now = new Map<string, number>();
    for (const el of box.current?.querySelectorAll<HTMLElement>("[data-row]") ?? []) {
      const id = el.dataset.row as string;
      const top = el.offsetTop;
      now.set(id, top);
      const old = before.get(id);
      if (old === undefined || calm) continue;
      // Start from where the row is on the screen, also in the middle of a move.
      const going = new DOMMatrix(getComputedStyle(el).transform).m42;
      const by = old + going - top;
      if (Math.abs(by) < 1) continue;
      for (const a of el.getAnimations()) a.cancel();
      el.animate([{ transform: `translateY(${by}px)` }, { transform: "none" }], {
        duration: 620,
        easing: "cubic-bezier(.3,1.1,.3,1)",
      });
    }
    tops.current = now;
  }, [order]);
  return box;
}

export function Rows({ c }: { c: CompareState }) {
  const all = c.laptops;
  const measures = orderOf(all, c.wishes);
  const same = (v: unknown[]) => v.every((x) => x === v[0]);
  const differ = measures.filter((m) => !same(all.map(m.of)));
  const factIds = Object.keys(FACTS) as FactId[];
  const factsDiffer = factIds.filter((f) => !same(all.map((l) => l.facts[f])));
  const equal = [
    ...measures.filter((m) => !differ.includes(m)).map((m) => [m.name, m.show(m.of(all[0]))]),
    ...factIds.filter((f) => !factsDiffer.includes(f)).map((f) => [FACTS[f], all[0].facts[f]]),
  ];
  const box = useGlide(`${differ.map((m) => m.id)} ${factsDiffer} ${all.length}`);

  return (
    <div ref={box} className={s.rows}>
      {differ.map((m) => {
        const top = Math.max(...LAPTOPS.map(m.of));
        const best = bestOf(m, all);
        const wished = m.matter && c.wishes.includes(m.matter);
        return (
          <section key={m.id} data-row={m.id} className={s.row} aria-label={m.name}>
            <h2 data-wished={wished || undefined}>
              {m.name}
              {m.note ? <small>{m.note}</small> : null}
            </h2>
            {all.map((l) => (
              <p key={l.id} data-best={m.of(l) === best || undefined}>
                <b>{m.show(m.of(l))}</b>
                <span>{words(m, l, all)}</span>
                <i style={{ "--part": m.of(l) / top } as CSSProperties} />
              </p>
            ))}
          </section>
        );
      })}
      {factsDiffer.map((f) => (
        <section key={f} data-row={f} className={s.row} aria-label={FACTS[f]}>
          <h2>{FACTS[f]}</h2>
          {all.map((l) => (
            <p key={l.id}>
              <b>{l.facts[f]}</b>
            </p>
          ))}
        </section>
      ))}
      <div data-row="same" className={s.same}>
        <button type="button" aria-expanded={c.all} onClick={() => c.setAll(!c.all)}>
          <span>
            <b>The same on {all.length === 2 ? "both" : "all three"}:</b>{" "}
            {LIST.format(equal.map(([name]) => small(name)))}
          </span>
          <ChevronDown aria-hidden="true" size={20} />
        </button>
        {c.all ? (
          <dl>
            {equal.map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
    </div>
  );
}
