"use client";

import { type Ref, useLayoutEffect, useRef } from "react";
import s from "./checkout-giant.module.css";
import { type items as goods, type Line, money } from "./order";

type Props = {
  ref?: Ref<HTMLDivElement>;
  bag: (typeof goods)[number][];
  delivery: { line: string; price: number };
  lines: Line[];
  total: number;
  /** How far the last part is: total, paid, barcode. */
  ending: number;
  torn?: boolean;
};

const bars = "3112132112311321121331121123211312211321123112";

/** Each new line pushes the paper up out of the slot, a few steps at a time, as the motor turns. */
function useFeed() {
  const paper = useRef<HTMLDivElement>(null);
  const tall = useRef(0);
  useLayoutEffect(() => {
    const el = paper.current;
    if (!el) return;
    const more = el.offsetHeight - tall.current;
    const first = !tall.current;
    tall.current = el.offsetHeight;
    if (first || !more || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const left = new DOMMatrix(getComputedStyle(el).transform).m42 + more;
    for (const a of el.getAnimations()) a.cancel();
    el.animate([{ transform: `translateY(${left}px)` }, { transform: "none" }], {
      duration: Math.min(1100, 120 + Math.abs(left) * 11),
      easing: `steps(${Math.max(3, Math.round(Math.abs(left) / 4))})`,
    });
  });
  return paper;
}

export function Receipt({ ref, bag, delivery, lines, total, ending, torn }: Props) {
  const paper = useFeed();
  return (
    <div ref={ref} className={s.carry}>
      <div ref={paper} className={s.paper} data-torn={torn || undefined}>
        <div className={s.printed}>
          <p className={s.shop}>Varde</p>
          <p className={s.center}>Workroom, Hopstraat 41</p>
          <hr />
          {bag.map((x) => (
            <p key={x.id}>
              <span>{x.name}</span>
              <span>{money(x.price)}</span>
            </p>
          ))}
          <p>
            <span>{delivery.line}</span>
            <span>{money(delivery.price)}</span>
          </p>
          {lines.length > 0 && <hr />}
          {lines.map((l) => (
            <p key={l.id}>
              <span>{l.left}</span>
            </p>
          ))}
          {ending > 0 && (
            <>
              <hr />
              <p className={s.sum}>
                <span>Total EUR</span>
                <span>{money(total)}</span>
              </p>
            </>
          )}
          {ending > 1 && <p className={s.center}>Paid. Wear it well.</p>}
          {ending > 2 && (
            <svg viewBox="0 0 92 14" preserveAspectRatio="none" aria-hidden="true">
              {[...bars].map((w, i) => (
                <rect
                  // biome-ignore lint/suspicious/noArrayIndexKey: a fixed drawing
                  key={i}
                  x={i * 2}
                  width={Number(w) * 0.5}
                  height="14"
                />
              ))}
            </svg>
          )}
        </div>
      </div>
    </div>
  );
}
