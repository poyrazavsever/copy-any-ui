"use client";

import { memo, type RefObject, useEffect, useRef, useState } from "react";
import { machines, type Point, toFill, toPath } from "./machines";
import s from "./pricing-flight.module.css";

const drawn = machines.map((shapes) =>
  shapes.map((shape) => ({ d: toPath(shape.points), fill: toFill(shape.colour) })),
);

type StillProps = { plan: number; className?: string };

/** A machine standing still, for the column heads. */
export const Still = memo(function Still({ plan, className }: StillProps) {
  return (
    <svg viewBox="0 0 320 240" className={className} aria-hidden="true">
      {drawn[plan].map((shape, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: the shapes never change order
        <path key={i} d={shape.d} fill={shape.fill} />
      ))}
    </svg>
  );
});

/**
 * The one machine in the sky. Every point of its outline hangs on a spring, so it can be sent
 * towards another machine at any moment, also half-way through a change.
 */
export function Craft({ plan, tilt }: { plan: number; tilt: RefObject<HTMLDivElement | null> }) {
  const [first] = useState(plan);
  const svg = useRef<SVGSVGElement>(null);
  const goal = useRef(plan);
  const wake = useRef<(() => void) | null>(null);

  useEffect(() => {
    const paths = [...(svg.current?.querySelectorAll("path") ?? [])];
    const now = machines[goal.current].map((shape) => ({
      points: shape.points.map((p) => [...p] as Point),
      speed: shape.points.map(() => [0, 0] as Point),
      colour: [...shape.colour],
    }));
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = 0;

    const draw = () => {
      now.forEach((shape, i) => {
        paths[i].setAttribute("d", toPath(shape.points));
        paths[i].setAttribute("fill", toFill(shape.colour));
      });
    };

    const tick = (time: number) => {
      const target = machines[goal.current];
      let left = Math.min((time - last) / 1000, 0.05);
      last = time;
      let busy = false;
      while (left > 0) {
        const dt = Math.min(left, 1 / 120);
        left -= dt;
        now.forEach((shape, i) => {
          // The body leads, small parts arrive a moment later.
          const stiff = i === 3 || i === 4 ? 150 : 105;
          const damp = 2 * Math.sqrt(stiff) * 0.66;
          shape.points.forEach((p, k) => {
            const v = shape.speed[k];
            const to = target[i].points[k];
            for (const a of [0, 1] as const) {
              v[a] += ((to[a] - p[a]) * stiff - v[a] * damp) * dt;
              p[a] += v[a] * dt;
              if (Math.abs(v[a]) > 0.4 || Math.abs(to[a] - p[a]) > 0.06) busy = true;
            }
          });
          shape.colour = shape.colour.map(
            (c, k) => c + (target[i].colour[k] - c) * (1 - 0.0008 ** dt),
          );
        });
      }
      if (!busy) {
        now.forEach((shape, i) => {
          shape.points = target[i].points.map((p) => [...p] as Point);
          shape.speed = shape.speed.map(() => [0, 0]);
          shape.colour = [...target[i].colour];
        });
      }
      draw();
      frame = busy ? requestAnimationFrame(tick) : 0;
    };

    wake.current = () => {
      if (calm.matches) {
        now.forEach((shape, i) => {
          shape.points = machines[goal.current][i].points.map((p) => [...p] as Point);
          shape.colour = [...machines[goal.current][i].colour];
        });
        draw();
      } else if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };
    return () => {
      wake.current = null;
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (goal.current === plan) return;
    goal.current = plan;
    wake.current?.();
  }, [plan]);

  return (
    <div className={s.craft} aria-hidden="true">
      <div ref={tilt} className={s.tilt}>
        <svg ref={svg} viewBox="0 0 320 240" className={s.craftArt}>
          <title>Flying machine</title>
          {drawn[first].map((shape, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: the shapes never change order
            <path key={i} d={shape.d} fill={shape.fill} />
          ))}
        </svg>
      </div>
    </div>
  );
}
