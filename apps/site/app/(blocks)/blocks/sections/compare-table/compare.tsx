"use client";

import { type CSSProperties, type KeyboardEvent, useEffect, useRef, useState } from "react";
import s from "./compare.module.css";

export type Plan = { id: string; name: string; text: string; price: string };
export type Feature = { name: string; values: (boolean | string)[] };

function Value({ value }: { value: boolean | string }) {
  if (typeof value === "string") return <span className={s.word}>{value}</span>;
  if (!value)
    return (
      <span className={s.none}>
        <span className={s.srOnly}>Not included</span>
      </span>
    );
  return (
    <span className={s.check}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M7 12.6l3.4 3.4L17.2 8.8" pathLength={1} />
      </svg>
      <span className={s.srOnly}>Included</span>
    </span>
  );
}

export function Compare({
  intro,
  plans,
  features,
  initial,
}: {
  intro: string;
  plans: Plan[];
  features: Feature[];
  initial: number;
}) {
  const [chosen, setChosen] = useState(initial);
  const [preview, setPreview] = useState<number | null>(null);
  const [stuck, setStuck] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const sentinel = useRef<HTMLDivElement>(null);
  const active = preview ?? chosen;

  useEffect(() => {
    const el = root.current;
    const mark = sentinel.current;
    if (!el || !mark) return;
    // Each row draws its own check marks the first time it comes into view.
    const rows = new IntersectionObserver(
      (entries) => {
        let order = 0;
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const row = e.target as HTMLElement;
          row.style.setProperty("--wait", `${order++ * 90}ms`);
          row.dataset.seen = "";
          rows.unobserve(row);
        }
      },
      { rootMargin: "0px 0px -4% 0px" },
    );
    for (const row of el.querySelectorAll("tbody tr")) rows.observe(row);
    // The heads are stuck once the line above the table has left through the top.
    const top = new IntersectionObserver(([e]) =>
      setStuck(!e.isIntersecting && e.boundingClientRect.top < 0),
    );
    top.observe(mark);
    return () => {
      rows.disconnect();
      top.disconnect();
    };
  }, []);

  /** Finds the plan column under the pointer, wherever in the table or cards it is. */
  const hover = (target: EventTarget) => {
    const cell = target instanceof Element ? target.closest<HTMLElement>("[data-col]") : null;
    setPreview(cell ? Number(cell.dataset.col) : null);
  };

  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (chosen + step + plans.length) % plans.length;
    setChosen(next);
    e.currentTarget.querySelectorAll<HTMLElement>("[role=radio]")[next]?.focus();
  };

  return (
    <div
      ref={root}
      className={s.compare}
      data-plan={plans[active].id}
      style={{ "--active": active, "--chosen": chosen } as CSSProperties}
      onPointerOver={(e) => e.pointerType === "mouse" && hover(e.target)}
      onPointerLeave={() => setPreview(null)}
    >
      <div className={s.cards}>
        <p className={s.intro}>{intro}</p>
        {plans.map((p, i) => (
          <div
            key={p.id}
            className={s.card}
            data-tint={p.id}
            data-col={i}
            data-active={active === i || undefined}
            data-chosen={chosen === i || undefined}
          >
            <h3>{p.name}</h3>
            <p>{p.text}</p>
            <p className={s.price}>
              {p.price}
              <span> a month</span>
            </p>
            <button
              type="button"
              aria-pressed={chosen === i}
              onClick={() => setChosen(i)}
              onFocus={() => setPreview(i)}
              onBlur={() => setPreview(null)}
            >
              {chosen === i ? `${p.name} chosen` : `Choose ${p.name}`}
            </button>
          </div>
        ))}
      </div>

      <div className={s.switcher} role="radiogroup" aria-label="Plan to show" onKeyDown={onTabKey}>
        <span className={s.thumb} aria-hidden="true" />
        {plans.map((p, i) => (
          // biome-ignore lint/a11y/useSemanticElements: a segmented control with a sliding thumb
          <button
            key={p.id}
            type="button"
            role="radio"
            aria-checked={chosen === i}
            tabIndex={chosen === i ? 0 : -1}
            onClick={() => setChosen(i)}
          >
            {p.name}
          </button>
        ))}
      </div>

      <div className={s.tableWrap}>
        <div ref={sentinel} className={s.sentinel} aria-hidden="true" />
        <table className={s.table}>
          <caption className={s.srOnly}>What each plan includes</caption>
          <thead data-stuck={stuck || undefined}>
            <tr>
              <th scope="col">Key features</th>
              {plans.map((p, i) => (
                <th
                  key={p.id}
                  scope="col"
                  data-col={i}
                  data-tint={p.id}
                  data-chosen={chosen === i || undefined}
                >
                  <span className={s.head}>
                    {p.name}
                    <span className={s.headPrice}>{p.price}</span>
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {features.map((f) => (
              <tr key={f.name}>
                <th scope="row">{f.name}</th>
                {plans.map((p, i) => (
                  <td
                    key={p.id}
                    data-col={i}
                    data-tint={p.id}
                    data-chosen={chosen === i || undefined}
                    style={{ "--col": i } as CSSProperties}
                  >
                    <Value value={f.values[i]} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <div className={s.highlight} aria-hidden="true" />
      </div>
    </div>
  );
}
