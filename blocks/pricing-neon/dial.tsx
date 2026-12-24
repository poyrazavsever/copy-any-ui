"use client";

import { type CSSProperties, type KeyboardEvent, type PointerEvent, useRef, useState } from "react";
import { planFor, plans } from "./plans";
import s from "./pricing-neon.module.css";

const last = plans[plans.length - 1].to;
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

/** Middle of a team size on the scale, as column number and place inside that column. */
function place(people: number): [number, number] {
  const k = planFor(people);
  const { from, to } = plans[k];
  return [k, (people - from + 0.5) / (to - from + 1)];
}

/** Four stretches of the scale stand exactly above the four cards, whatever sizes they hold. */
const spot = (column: number, at: number) =>
  `calc((100% - 3 * var(--gap)) / 4 * ${column + at} + var(--gap) * ${column})`;

export function Dial({ people, onChange }: { people: number; onChange: (n: number) => void }) {
  const track = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<number | null>(null);
  const [k, at] = place(people);

  const read = (e: PointerEvent) => {
    const el = track.current;
    if (!el) return;
    const box = el.getBoundingClientRect();
    const gap = Number.parseFloat(getComputedStyle(el).columnGap) || 0;
    const col = (box.width - gap * 3) / 4;
    const x = clamp(e.clientX - box.left, 0, box.width);
    const column = clamp(Math.floor((x + gap / 2) / (col + gap)), 0, 3);
    const { from, to } = plans[column];
    const inside = clamp((x - column * (col + gap)) / col, 0, 0.9999);
    setDrag(x);
    onChange(from + Math.floor(inside * (to - from + 1)));
  };

  const keys = (e: KeyboardEvent) => {
    const step: Record<string, number> = {
      ArrowRight: people + 1,
      ArrowUp: people + 1,
      ArrowLeft: people - 1,
      ArrowDown: people - 1,
      PageUp: plans[Math.min(3, k + 1)].from,
      PageDown: plans[Math.max(0, k - 1)].from,
      Home: 1,
      End: last,
    };
    if (!(e.key in step)) return;
    e.preventDefault();
    onChange(clamp(step[e.key], 1, last));
  };

  return (
    <div className={s.dial} data-drag={drag !== null || undefined}>
      <div
        ref={track}
        className={s.track}
        role="slider"
        tabIndex={0}
        aria-label="People on your team"
        aria-valuemin={1}
        aria-valuemax={last}
        aria-valuenow={people}
        aria-valuetext={`${people} ${people === 1 ? "person" : "people"}, ${plans[k].name} plan`}
        onKeyDown={keys}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          read(e);
        }}
        onPointerMove={(e) => drag !== null && read(e)}
        onPointerUp={() => setDrag(null)}
        onPointerCancel={() => setDrag(null)}
      >
        {plans.map((p, i) => (
          <span key={p.name} className={s.stretch} data-plan={i} data-on={i === k || undefined}>
            {Array.from({ length: p.to - p.from + 1 }, (_, n) => p.from + n).map((n) => (
              <i
                key={n}
                data-passed={n <= people || undefined}
                data-five={n % 5 === 0 || p.to < 16 || undefined}
              />
            ))}
          </span>
        ))}
        <span
          className={s.knob}
          data-plan={k}
          style={{ left: drag === null ? spot(k, at) : `${drag}px` } as CSSProperties}
        >
          <b data-edge={people === 1 ? "start" : people > 40 ? "end" : undefined}>
            {people}
            <small> {people === 1 ? "person" : "people"}</small>
          </b>
        </span>
      </div>
      <div className={s.scale} aria-hidden="true">
        {plans.map((p) => (
          <span key={p.name}>{p.from === p.to ? p.from : `${p.from} to ${p.to}`}</span>
        ))}
      </div>
    </div>
  );
}
