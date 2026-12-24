"use client";

import { useEffect, useId, useRef } from "react";
import s from "./about-numbers.module.css";

/**
 * Two figures on wheels. Thin and white while the drawer is shut; opening it rolls the wheels once
 * around, the strokes grow, and what was white becomes the hole through which the picture is seen.
 */

const W = 640;
const H = 360;
const BASE = 335;
const THIN = 200;
const THICK = 860;
const TIME = 1250;
const wheels = [
  { x: 162, turns: 2 },
  { x: 480, turns: 10 },
];

const out = (t: number) => 1 - (1 - t) ** 4;
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2);
const between = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));

export function Numeral({ n, open, picture }: { n: number; open: boolean; picture: string }) {
  const id = useId();
  const figures = [0, n];
  const root = useRef<SVGSVGElement>(null);
  /** 0 is shut, 1 is open; it can turn back at any moment. */
  const at = useRef(open ? 1 : 0);

  useEffect(() => {
    const svg = root.current;
    if (!svg) return;
    const texts = [...svg.querySelectorAll<SVGTextElement>("text")];
    const image = svg.querySelector("image");
    const to = open ? 1 : 0;
    const from = at.current;

    const paint = (p: number) => {
      at.current = p;
      // Shutting is the same way back, but the wheels keep turning forward.
      const roll = out(between(p, 0, 0.92));
      const weight = THIN + (THICK - THIN) * inOut(between(p, 0.12, 0.9));
      wheels.forEach((wheel, i) => {
        const turned = roll * wheel.turns;
        const step = Math.floor(turned + 1e-6);
        const part = turned - step;
        for (const k of [0, 1]) {
          const el = texts[i * 2 + k];
          const figure = i === 0 ? 0 : (n + step + k) % 10;
          el.textContent = String(figure);
          el.setAttribute("y", (BASE + (part - k) * H).toFixed(1));
          el.style.fontWeight = weight.toFixed(0);
        }
      });
      if (image) {
        const seen = between(p, 0.35, 0.8);
        image.style.opacity = seen.toFixed(3);
        image.setAttribute("transform", `translate(0 ${((1 - out(p)) * -46).toFixed(1)})`);
      }
    };

    if (from === to || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      paint(to);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const time = TIME * (open ? 1 : 0.6) * Math.abs(to - from);
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / time));
      paint(from + (to - from) * t);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [open, n]);

  return (
    <svg ref={root} className={s.numeral} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
        {wheels.map((wheel, i) =>
          [0, 1].map((k) => (
            <text
              key={`${wheel.x}-${k}`}
              x={wheel.x}
              y={BASE - k * H}
              textAnchor="middle"
              style={{ fontWeight: open ? THICK : THIN }}
            >
              {figures[i]}
            </text>
          )),
        )}
      </mask>
      <g mask={`url(#${id})`}>
        <rect width={W} height={H} />
        <image
          href={picture}
          y={-24}
          width={W}
          height={H + 48}
          preserveAspectRatio="xMidYMid slice"
          style={{ opacity: open ? 1 : 0 }}
        />
      </g>
    </svg>
  );
}
