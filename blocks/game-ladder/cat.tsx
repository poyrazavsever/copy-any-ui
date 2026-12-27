"use client";

import { type CSSProperties, useEffect, useRef } from "react";
import s from "./game-ladder.module.css";

/*
 * The cat. It sits on the end of a rung; when its row changes it crouches, stretches up in its other
 * pose and lands. `row` counts from the top of the ladder.
 */

function Sitting({ happy }: { happy: boolean }) {
  return (
    <g data-pose="sit">
      <path className={s.tail} d="M88 128c18 3 24 22 16 38-4 9-15 8-14-1" />
      <path d="M34 136c-6-34 2-62 28-66 28 4 40 34 34 64-1 8-6 12-14 12H46c-7 0-11-3-12-10z" />
      <path
        className={s.bib}
        d="M46 82c-6 14-6 28-2 38 3 7 13 7 17 0 5-11 5-27 1-38-5 3-11 3-16 0z"
      />
      <path className={s.legs} d="M44 143v-18M62 143v-18" />
      <path d="M24 16c-3-9 4-12 10-7l12 11h20L78 9c6-5 13-2 10 7l1 28c0 18-15 30-33 30S23 62 23 44z" />
      <path className={s.collar} d="M36 74c12 8 28 8 40 0" />
      {happy ? (
        <path className={s.smile} d="M33 47c3-6 10-6 13 0M65 47c3-6 10-6 13 0" />
      ) : (
        <g className={s.eyes}>
          <ellipse cx="40" cy="45" rx="7.5" ry="8.5" />
          <ellipse cx="71" cy="45" rx="7.5" ry="8.5" />
          <path d="M37 39v12M68 39v12" />
        </g>
      )}
      <path className={s.nose} d="M51 55h9l-4.5 5z" />
    </g>
  );
}

const Leaping = () => (
  <g data-pose="leap">
    <path className={s.tail} d="M58 126c-2 16 10 22 6 38" />
    <path className={s.limb} d="M44 60 34 14M72 60 80 8M46 116l-8 30M70 116l10 26" />
    <path d="M36 66c0-16 44-16 44 0l-2 50c-2 18-38 18-40 0z" />
    <path d="M32 24c-2-8 3-11 9-6l8 7h18l8-7c6-5 11-2 9 6l1 20c0 14-12 23-27 23S31 58 31 44z" />
    <path className={s.collar} d="M40 66c10 6 26 6 36 0" />
  </g>
);

type Props = {
  row: number;
  /** How many steps it has climbed; a change makes it jump. */
  step: number;
  happy: boolean;
  still: boolean;
};

export function Cat({ row, step, happy, still }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const art = useRef<SVGSVGElement>(null);
  const last = useRef<{ y: number; step: number; row: number } | null>(null);

  useEffect(() => {
    const [el, svg] = [box.current, art.current];
    if (!el || !svg) return;
    const y = new DOMMatrix(getComputedStyle(el).transform).m42;
    const was = last.current;
    last.current = { y, step, row };
    if (!was || still || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const way = was.y - y;
    if (was.step === step && was.row === row) return;
    if (step <= was.step) {
      const fall = el.animate([{ translate: `0 ${way}px` }, { translate: "0 0" }], {
        duration: 420,
        easing: "cubic-bezier(.4,0,.5,1)",
      });
      return () => fall.cancel();
    }
    const time = { duration: 620, delay: 240, fill: "backwards" } as const;
    const pose = (name: string, frames: number[]) =>
      svg.querySelector(`[data-pose="${name}"]`)?.animate(
        frames.map((opacity, i) => ({
          opacity,
          offset: [0, 0.26, 0.74, 1][i],
          easing: "step-end",
        })),
        time,
      );
    const runs = [
      el.animate(
        [
          { translate: `0 ${way}px` },
          { translate: `0 ${way}px`, offset: 0.24, easing: "cubic-bezier(.2,.7,.4,1)" },
          {
            translate: `0 ${-0.2 * el.offsetHeight}px`,
            offset: 0.7,
            easing: "cubic-bezier(.5,0,.9,.5)",
          },
          { translate: "0 0", offset: 0.84 },
          { translate: "0 0" },
        ],
        time,
      ),
      svg.animate(
        [
          { scale: "1 1" },
          { scale: "1.16 .76", offset: 0.2 },
          { scale: ".84 1.22", offset: 0.38 },
          { scale: ".95 1.06", offset: 0.8 },
          { scale: "1.16 .8", offset: 0.9 },
          { scale: "1 1" },
        ],
        time,
      ),
      pose("sit", [1, 0, 1, 1]),
      pose("leap", [0, 1, 0, 0]),
    ];
    return () => {
      for (const run of runs) run?.cancel();
    };
  }, [row, step, still]);

  return (
    <div ref={box} className={s.cat} style={{ "--row": row } as CSSProperties} aria-hidden>
      <svg ref={art} viewBox="0 0 120 176" aria-hidden="true">
        <Sitting happy={happy} />
        <Leaping />
      </svg>
    </div>
  );
}
