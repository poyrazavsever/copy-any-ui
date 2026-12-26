"use client";

import { type CSSProperties, useEffect, useRef } from "react";
import { drawings, views } from "./outlines";
import s from "./size-guide.module.css";
import type { Garment, Unit } from "./sizes";
import { makeTape, type Tape } from "./tape";

type Props = {
  garment: Garment;
  body: number;
  size: number;
  place: number;
  unit: Unit;
  pull: (body: number) => void;
};

/** The pattern paper: all sizes on top of each other, the chosen one in chalk, and the tape on top. */
export function Sheet({ garment, body, size, place, unit, pull }: Props) {
  const svg = useRef<SVGSVGElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const grip = useRef<HTMLDivElement>(null);
  const tape = useRef<Tape | null>(null);
  const now = useRef({ garment, size, pull });
  now.current = { garment, size, pull };

  const all = drawings[garment.kind];
  const one = all[size];
  const view = views[garment.kind];

  useEffect(() => {
    if (!canvas.current || !grip.current || !svg.current) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const t = makeTape(canvas.current, grip.current, {
      calm: () => still.matches,
      limits: () => [now.current.garment.low, now.current.garment.high],
      pull: (v) => now.current.pull(v),
    });
    tape.current = t;
    return () => {
      t.stop();
      tape.current = null;
    };
  }, []);

  useEffect(() => {
    const box = svg.current;
    const t = tape.current;
    if (!box || !t) return;
    const lay = () => {
      const m = box.getScreenCTM();
      const b = canvas.current?.getBoundingClientRect();
      if (!m || !b) return;
      t.put({ x: m.e - b.left, half: one.half * m.a, y: one.tape * m.d + m.f - b.top });
    };
    lay();
    let w = 0;
    let h = 0;
    const watch = new ResizeObserver(() => {
      lay();
      if (box.clientWidth === w && box.clientHeight === h) return;
      w = box.clientWidth;
      h = box.clientHeight;
      if (canvas.current?.dataset.w === `${w}x${h}`) return;
      if (canvas.current) canvas.current.dataset.w = `${w}x${h}`;
      t.resize();
    });
    watch.observe(box);
    return () => watch.disconnect();
  }, [one]);

  useEffect(() => tape.current?.set(body), [body]);
  useEffect(() => tape.current?.unit(unit === "in"), [unit]);

  return (
    <div className={s.sheet} data-kind={garment.kind}>
      <svg
        ref={svg}
        className={s.pattern}
        viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
        role="img"
        aria-label={`${garment.name} pattern with all seven sizes on top of each other. Size ${garment.sizes[size]} is drawn in blue chalk.`}
      >
        <defs>
          <pattern id="size-guide-chalk" width="46" height="46" patternUnits="userSpaceOnUse">
            <rect width="46" height="46" className={s.chalkBase} />
            <path
              className={s.chalkGap}
              d="M3 5h2M14 2h1M25 7h3M38 4h1M9 13h1M20 16h2M33 13h1M43 17h2M2 22h1M13 25h3M28 23h1M39 27h2M6 33h2M19 35h1M31 34h2M44 37h1M11 42h1M24 43h2M36 44h1M8 19h1M27 29h1M17 9h1M41 10h1M34 40h1"
            />
          </pattern>
        </defs>
        <path d={one.edge} className={s.cloth} />
        {all.map((d, i) => {
          const away = Math.tanh((i - place) * 0.8);
          return (
            <g
              key={`${garment.kind}${garment.sizes[i]}`}
              className={s.nest}
              style={{ "--grow": 1 + away * 0.014 } as CSSProperties}
            >
              <path d={d.edge} className={s.edge} />
            </g>
          );
        })}
        <g key={garment.kind + size} className={s.nest} style={{ "--grow": 1 } as CSSProperties}>
          <path d={one.seams} className={s.seams} />
          {one.buttons.map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="6.5" className={s.button} />
          ))}
          {one.notches.map(([x, y, a]) => (
            <path
              key={x}
              d="M0-9L15 0L0 9Z"
              transform={`translate(${x} ${y}) rotate(${a})`}
              className={s.notch}
            />
          ))}
          <path d={one.edge} className={s.chalk} pathLength={1} />
          <path d={one.edge} className={s.dust} pathLength={1} />
        </g>
        {all.map((d, i) => (
          <text
            key={garment.sizes[i]}
            x={d.label[0]}
            y={d.label[1] + 6}
            className={s.size}
            data-on={i === size}
          >
            {garment.sizes[i]}
          </text>
        ))}
      </svg>
      <canvas ref={canvas} className={s.tape} />
      <div ref={grip} className={s.grip}>
        <span />
      </div>
    </div>
  );
}
