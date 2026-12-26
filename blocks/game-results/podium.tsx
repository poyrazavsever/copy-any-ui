"use client";

import { type RefObject, useEffect, useRef, useState } from "react";
import { Car, CarDefs, type CarKind } from "./cars";
import { throwConfetti } from "./confetti";
import s from "./game-results.module.css";
import { createMotor, FLOOR, type Motor, WAIT } from "./motor";
import { clock, order, total } from "./race";

/** The body each driver on the podium drives. */
const kinds: Record<string, CarKind> = { dot: "racer", bee: "stream", otto: "buggy" };
const spots = [
  { x: 440, high: 240 },
  { x: 154, high: 178 },
  { x: 726, high: 128 },
];
const WIDE = 276;
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The first three on their tin boxes. */
export function Podium({ motor, onUp }: { motor: RefObject<Motor | null>; onUp: () => void }) {
  const svg = useRef<SVGSVGElement>(null);
  const strips = useRef<HTMLCanvasElement>(null);
  const [up, setUp] = useState(0);
  const [share, setShare] = useState(1);
  const call = useRef(onUp);
  useEffect(() => {
    call.current = onUp;
  });

  useEffect(() => {
    if (!svg.current) return;
    const calm = still();
    const made = createMotor(svg.current, spots, calm, () => {
      setUp((n) => n + 1);
      call.current();
    });
    motor.current = made;
    const t = window.setTimeout(made.start, calm ? 0 : 420);
    return () => {
      clearTimeout(t);
      made.destroy();
    };
  }, [motor]);

  // The clocks run up whenever the podium stands; the tin comes down only the first time.
  useEffect(() => {
    if (!up || still()) return;
    const canvas = strips.current;
    let stop: (() => void) | undefined;
    if (up === 1 && canvas) {
      const css = getComputedStyle(canvas);
      const inks = ["--sec-cherry", "--sec-cream", "--sec-green", "--sec-brass"];
      stop =
        throwConfetti(
          canvas,
          inks.map((v) => css.getPropertyValue(v)),
          () => {
            canvas.width = 0;
          },
        ) ?? undefined;
    }
    let frame = 0;
    const from = performance.now();
    const count = (now: number) => {
      const t = Math.min(1, Math.max(0, now - from) / 1100);
      setShare(1 - (1 - t) ** 4);
      if (t < 1) frame = requestAnimationFrame(count);
    };
    frame = requestAnimationFrame(count);
    return () => {
      cancelAnimationFrame(frame);
      stop?.();
    };
  }, [up]);

  return (
    <div className={s.podium}>
      {/* biome-ignore lint/a11y/useSemanticElements: a fieldset cannot be a drawing */}
      <svg
        ref={svg}
        viewBox="0 0 880 400"
        preserveAspectRatio="xMidYMax meet"
        role="group"
        aria-label="The first three"
      >
        <CarDefs />
        <defs>
          <linearGradient id="gr-box" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="var(--sec-box-deep)" />
            <stop offset="0.05" stopColor="var(--sec-box-light)" />
            <stop offset="0.12" stopColor="var(--sec-box)" />
            <stop offset="0.86" stopColor="var(--sec-box)" />
            <stop offset="0.96" stopColor="var(--sec-box-light)" />
            <stop offset="1" stopColor="var(--sec-box-deep)" />
          </linearGradient>
          <clipPath id="gr-floor">
            <rect x="-900" y="-400" width="3000" height={FLOOR + 400} />
          </clipPath>
        </defs>
        <g clipPath="url(#gr-floor)">
          {spots.map(({ x, high }, i) => {
            const d = order[i];
            const big = high > 200;
            return (
              <g key={d.id} data-block="" transform={`translate(0 ${high})`}>
                <g transform={`translate(${x - WIDE / 2} ${FLOOR - high})`}>
                  <rect y="6" width={WIDE} height={high + 40} fill="url(#gr-box)" />
                  <rect width={WIDE} height="10" rx="5" fill="url(#gr-tin)" />
                  <g className={s.box}>
                    <text className={s.boxPlace} x="22" y={big ? 88 : 76} fontSize={big ? 84 : 72}>
                      {i + 1}
                    </text>
                    <text className={s.boxShort} x={WIDE - 24} y="64" textAnchor="end">
                      {d.initials}
                    </text>
                    <text className={s.boxName} x={WIDE - 22} y="42" textAnchor="end">
                      {d.name}
                    </text>
                    <text className={s.boxTime} x={WIDE - 22} y="66" textAnchor="end">
                      {clock(total(d) * share)}
                    </text>
                  </g>
                </g>
              </g>
            );
          })}
        </g>
        <rect className={s.floor} x="-900" y={FLOOR} width="3000" height="1400" />
        {spots.map(({ x }, i) => {
          const d = order[i];
          return (
            // biome-ignore lint/a11y/useSemanticElements: a drawing cannot hold a button element
            <g
              key={d.id}
              data-place=""
              className={s.toy}
              transform={`translate(${x + WAIT} ${FLOOR})`}
              role="button"
              tabIndex={0}
              aria-label={`Wind up the car of ${d.name}`}
              onClick={() => motor.current?.tease(i)}
              onKeyDown={(e) => {
                if (e.key !== "Enter" && e.key !== " ") return;
                e.preventDefault();
                motor.current?.tease(i);
              }}
            >
              <Car kind={kinds[d.id] ?? "racer"} number={d.number} />
            </g>
          );
        })}
      </svg>
      <div className={s.strips} aria-hidden="true">
        <canvas ref={strips} />
      </div>
    </div>
  );
}
