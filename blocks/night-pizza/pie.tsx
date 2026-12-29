"use client";

import { type CSSProperties, useCallback, useEffect, useRef, useState } from "react";
import { WEDGE } from "./art";
import { cheesePath, LIFTED } from "./cheese";
import { type Pie, TOPPINGS } from "./menu";
import s from "./night-pizza.module.css";

const REST = 12;
const AWAY = 430;
const LET_GO = 262;

const angle = (i: number) => i * 45 + 22.5;
const SLOTS = [0, 1, 2, 3, 4, 5, 6, 7];

/** The eighth of the square that belongs to a slot, as a clip path. */
const zone = (i: number) => {
  const point = (deg: number) => {
    const a = (deg * Math.PI) / 180;
    return `${(50 + 70 * Math.sin(a)).toFixed(2)}% ${(50 - 70 * Math.cos(a)).toFixed(2)}%`;
  };
  return `polygon(50% 50%, ${point(i * 45)}, ${point(i * 45 + 22.5)}, ${point(i * 45 + 45)})`;
};

type Body = { d: number; v: number; pulling: boolean };

export function PieView({
  pie,
  slot,
  onSlot,
}: {
  pie: Pie;
  slot: number;
  onSlot: (slot: number) => void;
}) {
  // What lies on the board now. It follows `pie` once the old slice is out of the way.
  const [faces, setFaces] = useState<Pie>(pie);
  const [first] = useState(slot);
  const shown = useRef<Pie>([...pie]);
  const want = useRef(pie);
  const picked = useRef(slot);
  const bodies = useRef<Body[]>(
    pie.map((_, i) => ({ d: i === slot ? LIFTED : REST, v: 0, pulling: false })),
  );
  const slices = useRef<(SVGGElement | null)[]>([]);
  const cheese = useRef<(SVGPathElement | null)[]>([]);
  const frame = useRef(0);
  const last = useRef(0);

  const paint = useCallback((i: number) => {
    const { d, pulling } = bodies.current[i];
    const g = slices.current[i];
    g?.setAttribute("transform", `translate(0 ${(-d).toFixed(2)})`);
    g?.setAttribute("opacity", Math.min(1, Math.max(0, (AWAY - d) / 110)).toFixed(3));
    cheese.current[i]?.setAttribute(
      "d",
      pulling ? cheesePath(d - LIFTED, (angle(i) * Math.PI) / 180) : "",
    );
  }, []);

  const step = useCallback(
    (now: number) => {
      const dt = Math.min(0.032, (now - last.current) / 1000 || 0.016);
      last.current = now;
      let busy = false;
      let swapped = false;

      for (const i of SLOTS) {
        const b = bodies.current[i];
        const goal = want.current[i];
        const home = i === picked.current ? LIFTED : REST;

        if (shown.current[i] !== goal && shown.current[i] !== null) {
          // Pull: the cheese holds it back until it lets go, then it flies.
          b.pulling = true;
          const strain = Math.min(1, Math.max(0, (b.d - LIFTED) / (LET_GO - LIFTED)));
          const speed = strain < 1 ? 720 - 430 * strain : 2300;
          b.v += (speed - b.v) * Math.min(1, dt * (strain < 1 ? 14 : 9));
          b.d += b.v * dt;
          busy = true;
          if (b.d >= AWAY) {
            b.d = AWAY;
            b.v = 0;
            b.pulling = false;
            shown.current[i] = goal;
            swapped = true;
          }
        } else if (goal !== null) {
          if (shown.current[i] === null) {
            shown.current[i] = goal;
            b.d = AWAY;
            swapped = true;
          }
          b.v += (-190 * (b.d - home) - 21 * b.v) * dt;
          b.d += b.v * dt;
          if (Math.abs(b.d - home) < 0.2 && Math.abs(b.v) < 3) {
            b.d = home;
            b.v = 0;
            b.pulling = false;
          } else busy = true;
        }
        paint(i);
      }

      if (swapped) setFaces([...shown.current]);
      frame.current = busy || swapped ? requestAnimationFrame(step) : 0;
    },
    [paint],
  );

  useEffect(() => {
    want.current = pie;
    picked.current = slot;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      shown.current = [...pie];
      for (const i of SLOTS) {
        const home = i === slot ? LIFTED : REST;
        bodies.current[i] = { d: pie[i] ? home : AWAY, v: 0, pulling: false };
        paint(i);
      }
      setFaces([...pie]);
      return;
    }
    if (!frame.current) {
      last.current = performance.now();
      frame.current = requestAnimationFrame(step);
    }
  }, [pie, slot, step, paint]);

  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    },
    [],
  );

  return (
    <fieldset className={s.pie}>
      <legend className={s.hidden}>Pick a place on the pie to change</legend>
      <svg viewBox="-520 -520 1040 1040" aria-hidden="true">
        <circle r="516" className={s.panRim} />
        <circle r="496" className={s.pan} />
        {SLOTS.map((i) => (
          <g
            key={i}
            transform={`rotate(${angle(i)}) translate(0 -30)`}
            className={s.gap}
            data-on={i === slot || undefined}
            data-empty={pie[i] === null || undefined}
          >
            <path d={WEDGE} />
            <path d="M-26 -270H26M0 -296V-244" transform={`rotate(${-angle(i)} 0 -270)`} />
          </g>
        ))}
        {SLOTS.map((i) => {
          const face = faces[i];
          return (
            <g key={i} transform={`rotate(${angle(i)})`}>
              <g
                ref={(el) => {
                  slices.current[i] = el;
                }}
                transform={`translate(0 ${i === first ? -LIFTED : -REST})`}
              >
                {face ? (
                  <>
                    <use
                      href="#np-halo"
                      className={s.halo}
                      data-on={(i === slot && face === pie[i]) || undefined}
                    />
                    <use href={`#np-slice-${face}`} />
                  </>
                ) : null}
              </g>
            </g>
          );
        })}
        {SLOTS.map((i) => (
          <path
            key={i}
            ref={(el) => {
              cheese.current[i] = el;
            }}
            transform={`rotate(${angle(i)})`}
            className={s.cheese}
          />
        ))}
      </svg>
      {SLOTS.map((i) => (
        <label key={i} className={s.zone} style={{ clipPath: zone(i) } as CSSProperties}>
          <input
            type="radio"
            name="slot"
            className={s.hidden}
            checked={i === slot}
            onChange={() => onSlot(i)}
          />
          <span className={s.hidden}>
            Slice {i + 1}, {TOPPINGS.find((t) => t.id === pie[i])?.name ?? "empty"}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
