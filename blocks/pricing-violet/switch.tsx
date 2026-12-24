"use client";

import { type CSSProperties, type PointerEvent, useRef, useState } from "react";
import { TERMS } from "./data";
import s from "./pricing-violet.module.css";

/** Three real radios with one thumb you can also drag. Prices follow as soon as it passes half-way. */
export function TermSwitch({ value, onChange }: { value: number; onChange: (i: number) => void }) {
  const track = useRef<HTMLDivElement>(null);
  const grab = useRef<{ x: number; from: number; moved: boolean; last: number } | null>(null);
  const [drag, setDrag] = useState<number | null>(null);
  const [pull, setPull] = useState(0);
  const steps = TERMS.length;

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button) return;
    grab.current = { x: e.clientX, from: value, moved: false, last: e.clientX };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const g = grab.current;
    const box = track.current?.getBoundingClientRect();
    if (!g || !box) return;
    if (!g.moved && Math.abs(e.clientX - g.x) < 5) return;
    if (!g.moved) {
      g.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const raw = g.from + (e.clientX - g.x) / ((box.width - 12) / steps);
    // A little give past both ends.
    const over = raw < 0 ? raw : raw > steps - 1 ? raw - steps + 1 : 0;
    const at = raw - over + Math.sign(over) * (1 - Math.exp(-Math.abs(over) * 1.4)) * 0.09;
    setPull(Math.max(-1, Math.min(1, (e.clientX - g.last) / 22)));
    g.last = e.clientX;
    setDrag(at);
    const near = Math.max(0, Math.min(steps - 1, Math.round(at)));
    if (near !== value) onChange(near);
  };
  const up = () => {
    grab.current = null;
    setDrag(null);
    setPull(0);
  };

  return (
    <div
      ref={track}
      className={s.switch}
      role="radiogroup"
      aria-label="How long you commit"
      data-drag={drag !== null || undefined}
      style={{ "--at": drag ?? value, "--pull": Math.abs(pull) } as CSSProperties}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      {TERMS.map((t, i) => (
        <label key={t.id}>
          <input
            type="radio"
            name="term"
            checked={i === value}
            onChange={() => onChange(i)}
            className={s.srOnly}
          />
          {t.name}
        </label>
      ))}
      <span className={s.thumb} aria-hidden="true">
        {TERMS.map((t) => (
          <span key={t.id}>{t.name}</span>
        ))}
      </span>
    </div>
  );
}
