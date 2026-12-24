"use client";

import { useLayoutEffect, useRef, useState } from "react";
import s from "./about-numbers.module.css";
import { Numeral } from "./numeral";

const rows = [
  {
    name: "Letterpress",
    picture: "/blocks/about-numbers/type.webp",
    text: "Posters, cards and covers from wood and metal type, set by hand and printed one sheet at a time. You can feel the words with your thumb.",
    facts: ["From 50 sheets", "Two weeks", "Four inks at most"],
  },
  {
    name: "Sign painting",
    picture: "/blocks/about-numbers/enamel.webp",
    text: "Shopfronts, vans and doors in enamel. We chalk the line, you nod, we paint. It fades slowly and looks better for it.",
    facts: ["On site, any weather but rain", "One to three days", "Touched up free in year one"],
  },
  {
    name: "Neon",
    picture: "/blocks/about-numbers/neon.webp",
    text: "Real glass, bent over a flame from a drawing at full size. Your handwriting works. So does your grandmother’s.",
    facts: ["Up to two metres", "Five weeks", "We come and hang it"],
  },
  {
    name: "Cut letters",
    picture: "/blocks/about-numbers/letters.webp",
    text: "Brass, steel and lacquered wood, sawn, filed and drilled for the wall. Offcuts become the alphabet by our front door.",
    facts: ["From 40 mm tall", "Three weeks", "Paper template included"],
  },
];

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Every row is a full drawer; the next one lies over it and leaves only its top in view. Opening
 * one sets the new layout at once, then each drawer travels from where it was, one after the other.
 */
export function Drawers() {
  const [open, setOpen] = useState<number | null>(0);
  const list = useRef<HTMLDivElement>(null);
  /** Where everything stood before the change, and which row was pressed. */
  const before = useRef<{ tops: number[]; heads: number[]; row: number } | null>(null);

  const parts = () => {
    const box = list.current;
    if (!box) return { drawers: [], heads: [] };
    const after = box.nextElementSibling as HTMLElement | null;
    return {
      drawers: [...(box.children as HTMLCollectionOf<HTMLElement>), ...(after ? [after] : [])],
      heads: [...box.querySelectorAll<HTMLElement>("h2")],
    };
  };
  const top = (el: Element) => el.getBoundingClientRect().top;

  const toggle = (row: number) => {
    const { drawers, heads } = parts();
    before.current = {
      tops: drawers.map(top),
      heads: heads.map((h, i) => top(h) - top(drawers[i])),
      row,
    };
    for (const el of [...drawers, ...heads]) for (const a of el.getAnimations()) a.cancel();
    setOpen(open === row ? null : row);
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs once for every change of the open row
  useLayoutEffect(() => {
    const was = before.current;
    before.current = null;
    if (!was) return;
    const { drawers, heads } = parts();
    // The pressed row stays under the finger, whatever closed above it.
    const jump = top(drawers[was.row]) - was.tops[was.row];
    if (Math.abs(jump) > 1) scrollBy({ top: jump, behavior: "instant" });
    if (calm()) return;
    drawers.forEach((el, i) => {
      const from = was.tops[i] - top(el);
      if (Math.abs(from) < 1) return;
      const far = Math.abs(i - was.row);
      el.animate([{ transform: `translateY(${from}px)` }, { transform: "none" }], {
        duration: 760 + far * 90,
        delay: Math.max(0, far - 1) * 45,
        easing: "cubic-bezier(0.22, 1, 0.3, 1)",
        fill: "backwards",
      });
    });
    heads.forEach((h, i) => {
      const from = was.heads[i] - (top(h) - top(drawers[i]));
      if (Math.abs(from) < 1) return;
      h.animate([{ transform: `translateY(${from}px)` }, { transform: "none" }], {
        duration: 760,
        easing: "cubic-bezier(0.22, 1, 0.3, 1)",
      });
    });
  }, [open]);

  return (
    <div className={s.drawers} ref={list} id="workshop">
      {rows.map((row, i) => (
        <section key={row.name} className={s.drawer} data-open={open === i || undefined}>
          <div className={s.inner}>
            <Numeral n={i + 1} open={open === i} picture={row.picture} />
            <h2>
              <button
                type="button"
                aria-expanded={open === i}
                aria-controls={`kerf-${i}`}
                onClick={() => toggle(i)}
              >
                {row.name}
                <i aria-hidden="true" />
              </button>
            </h2>
            <div className={s.text} id={`kerf-${i}`} inert={open !== i}>
              <p>{row.text}</p>
              <ul>
                {row.facts.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}
