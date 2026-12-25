"use client";

import { type KeyboardEvent, type PointerEvent, useRef } from "react";
import s from "./dash-car.module.css";

export const DIAL_MAX = 400;
const R = 128;
const point = (km: number, r = R) => {
  const a = ((135 + (270 * km) / DIAL_MAX) * Math.PI) / 180;
  return [160 + Math.cos(a) * r, 160 + Math.sin(a) * r].map((n) => n.toFixed(2));
};
const arc = (from: number, to: number) => {
  const [x1, y1] = point(from);
  const [x2, y2] = point(to);
  return `M${x1} ${y1}A${R} ${R} 0 ${((to - from) / DIAL_MAX) * 270 > 180 ? 1 : 0} 1 ${x2} ${y2}`;
};

type Props = { now: number; target: number; max: number; onChange: (km: number) => void };

/** Three quarters of a circle: what is in the battery is solid, what you ask for is drawn up to the knob. */
export function Dial({ now, target, max, onChange }: Props) {
  const svg = useRef<SVGSVGElement>(null);
  const min = Math.min(Math.ceil(now / 5) * 5, max);
  const set = (km: number) => onChange(Math.max(min, Math.min(max, Math.round(km / 5) * 5)));

  const read = (e: PointerEvent) => {
    const b = svg.current?.getBoundingClientRect();
    if (!b) return;
    const deg =
      (Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) * 180) /
      Math.PI;
    let turn = (deg - 135 + 720) % 360;
    if (turn > 270) turn = turn > 315 ? 0 : 270;
    set((turn / 270) * DIAL_MAX);
  };

  const key = (e: KeyboardEvent) => {
    const step: Record<string, number> = {
      ArrowRight: 5,
      ArrowUp: 5,
      ArrowLeft: -5,
      ArrowDown: -5,
      PageUp: 50,
      PageDown: -50,
      Home: -999,
      End: 999,
    };
    if (!(e.key in step)) return;
    e.preventDefault();
    set(target + step[e.key]);
  };

  const [kx, ky] = point(target);
  return (
    <div
      className={s.dial}
      role="slider"
      tabIndex={0}
      aria-label="How far you want to go"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={Math.max(target, min)}
      aria-valuetext={`${target} kilometres`}
      onKeyDown={key}
    >
      <svg ref={svg} viewBox="0 0 320 320" aria-hidden="true">
        <path d={arc(0, DIAL_MAX)} className={s.track} />
        <path d={arc(0, Math.max(target, now))} className={s.wanted} />
        <path d={arc(0, Math.max(now, 1))} className={s.held} />
        <circle cx={kx} cy={ky} r="21" className={s.knob} />
        <circle cx={kx} cy={ky} r="6" className={s.knobDot} />
        <path
          d={arc(0, DIAL_MAX)}
          className={s.grab}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            read(e);
          }}
          onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && read(e)}
        />
      </svg>
      <p className={s.dialValue} aria-hidden="true">
        <span>{target}</span>
        km
      </p>
    </div>
  );
}
