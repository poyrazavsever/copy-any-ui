"use client";

import { type CSSProperties, type Ref, useEffect, useImperativeHandle, useRef } from "react";
import s from "./game-ladder.module.css";

/* One rung is drawn in hundredths of a tile: four tiles of 100, 10 between them, rails on both sides. */
const WIDE = 610;
const TILE = 100;
const GAP = 10;
const PLACES = [0, 1, 2, 3];
const middle = (place: number) => WIDE / 2 + (place - 1.5) * (TILE + GAP);
const dip = (x: number) => 1 - ((x - WIDE / 2) / (WIDE / 2)) ** 2;

export type RungHandle = { sag: () => void };

type Props = {
  row: number;
  word: string;
  /** The place that changed here, with the letter it had one rung below. */
  turned?: { place: number; was: string };
  kind: "empty" | "set" | "loose" | "goal";
  lit?: boolean[];
  picked?: number;
  /** A letter that was tried and refused. */
  wrong?: { place: number; letter: string } | null;
  onPick?: (place: number) => void;
  handle?: Ref<RungHandle>;
};

export function Rung(props: Props) {
  const { row, word, turned, kind, lit, picked, wrong, onPick, handle } = props;
  const bar = useRef<SVGSVGElement>(null);
  const tiles = useRef<HTMLDivElement>(null);
  const spring = useRef({ bend: 0, speed: 0, load: 0, frame: 0, until: 0 });

  const draw = () => {
    const { bend } = spring.current;
    for (const path of bar.current?.children ?? [])
      path.setAttribute("d", `M10 50Q${WIDE / 2} ${50 + bend * 2} ${WIDE - 10} 50`);
    [...(tiles.current?.children ?? [])].forEach((tile, i) => {
      const x = middle(i);
      const lean = (Math.atan((-8 * bend * (x - WIDE / 2)) / WIDE ** 2) * 180) / Math.PI;
      (tile as HTMLElement).style.transform =
        `translateY(${(bend * dip(x)).toFixed(2)}%) rotate(${lean.toFixed(2)}deg)`;
    });
  };

  /** Pushes the rung down with `speed`, and holds a weight on it for a while. */
  const push = (speed: number, load = 0, hold = 0) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const sp = spring.current;
    let before = performance.now();
    sp.speed += speed;
    sp.load = load;
    sp.until = before + hold;
    cancelAnimationFrame(sp.frame);
    const run = (time: number) => {
      const dt = Math.min(0.032, Math.max(0, (time - before) / 1000));
      before = time;
      const goal = time < sp.until ? sp.load : 0;
      for (let i = 0; i < 4; i++) {
        sp.speed += ((goal - sp.bend) * 520 - sp.speed * 9) * (dt / 4);
        sp.bend += sp.speed * (dt / 4);
      }
      if (time > sp.until && Math.abs(sp.bend) < 0.1 && Math.abs(sp.speed) < 2) {
        sp.bend = 0;
        sp.speed = 0;
        draw();
        return;
      }
      draw();
      sp.frame = requestAnimationFrame(run);
    };
    sp.frame = requestAnimationFrame(run);
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: the click belongs to the moment a rung is set
  useEffect(() => {
    if (kind !== "set" || !turned) return;
    const wait = setTimeout(() => push(230), 260);
    return () => clearTimeout(wait);
  }, [kind]);
  useEffect(() => () => cancelAnimationFrame(spring.current.frame), []);
  useImperativeHandle(handle, () => ({ sag: () => push(120, 24, 620) }));

  return (
    <div
      className={s.rung}
      data-kind={kind}
      data-fresh={kind === "set" && !!turned}
      style={{ "--row": row } as CSSProperties}
    >
      <div className={s.swing}>
        <svg ref={bar} className={s.bar} viewBox={`0 0 ${WIDE} 100`} aria-hidden="true">
          <path className={s.barShade} d={`M10 50H${WIDE - 10}`} />
          <path className={s.barLow} d={`M10 50H${WIDE - 10}`} />
          <path className={s.barTop} d={`M10 50H${WIDE - 10}`} />
        </svg>
        {word && (
          <div ref={tiles} className={s.word}>
            {PLACES.map((i) => {
              const letter = word[i];
              if (kind === "loose") {
                const bad = wrong?.place === i ? wrong.letter : null;
                return (
                  <span key={i} className={s.slot}>
                    <button
                      type="button"
                      className={s.tile}
                      aria-pressed={picked === i}
                      aria-label={`Letter ${i + 1}, ${letter.toUpperCase()}`}
                      onClick={() => onPick?.(i)}
                      data-place={i}
                      data-bad={!!bad}
                    >
                      <b>{letter}</b>
                      {bad && <b className={s.back}>{bad}</b>}
                    </button>
                  </span>
                );
              }
              const was = turned?.place === i ? turned.was : null;
              return (
                <span key={i} className={s.slot} aria-hidden="true">
                  <span className={s.tile} data-turned={!!was} data-lit={lit?.[i]}>
                    <b>{letter}</b>
                    {was && <b className={s.back}>{was}</b>}
                  </span>
                </span>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
