"use client";

import { type KeyboardEvent, type PointerEvent, useEffect, useRef } from "react";
import s from "./dash-payday.module.css";
import { days, nth } from "./data";
import { calm, spring } from "./liquid";

/** Twenty-eight dots; the lime drop is the payday and can be dragged. */
export function Calendar({
  day,
  busy,
  pick,
}: {
  day: number;
  busy: Map<number, string>;
  pick: (day: number) => void;
}) {
  const grid = useRef<HTMLDivElement>(null);
  const shape = useRef<SVGPathElement>(null);
  const held = useRef(false);
  const wake = useRef(() => {});
  const k = useRef({ day, x: [0, 0], y: [0, 0], tail: [0, 0], tailY: [0, 0], finger: [0, 0] });

  useEffect(() => {
    const el = grid.current;
    if (!el) return;
    const m = k.current;
    let frame = 0;
    let last = 0;
    const goal = () => {
      const w = el.clientWidth / 7;
      const h = el.clientHeight / (days / 7);
      if (held.current) return m.finger;
      return [(((m.day - 1) % 7) + 0.5) * w, (Math.floor((m.day - 1) / 7) + 0.5) * h];
    };
    const draw = () => {
      const r = Math.min(20, el.clientWidth / 14 - 0.5) + (held.current ? 2 : 0);
      const [hx, hy] = [m.x[0], m.y[0]];
      const [tx, ty] = [m.tail[0], m.tailY[0]];
      const d = Math.hypot(tx - hx, ty - hy);
      const small = r * Math.max(0.28, 1 - d / 120);
      const a = Math.atan2(ty - hy, tx - hx);
      const nx = -Math.sin(a);
      const ny = Math.cos(a);
      // A drop: two circles and a waist that thins as they part.
      const mx = (hx + tx) / 2;
      const my = (hy + ty) / 2;
      const waist = Math.max(2, ((r + small) / 2) * (1 - d / 150));
      shape.current?.setAttribute(
        "d",
        d < 0.6
          ? `M${hx - r} ${hy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`
          : `M${hx + nx * r} ${hy + ny * r}Q${mx + nx * waist} ${my + ny * waist} ${tx + nx * small} ${ty + ny * small}A${small} ${small} 0 0 0 ${tx - nx * small} ${ty - ny * small}Q${mx - nx * waist} ${my - ny * waist} ${hx - nx * r} ${hy - ny * r}A${r} ${r} 0 0 0 ${hx + nx * r} ${hy + ny * r}Z`,
      );
    };
    const step = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
      last = now;
      const [x, y] = goal();
      let rest = true;
      for (const [v, to, stiff, damp] of [
        [m.x, x, 420, 34],
        [m.y, y, 420, 34],
        [m.tail, x, 150, 19],
        [m.tailY, y, 150, 19],
      ] as const)
        rest = spring(v, to, stiff, damp, dt) && rest;
      draw();
      frame = rest && !held.current ? 0 : requestAnimationFrame(step);
    };
    const settle = () => {
      const [x, y] = goal();
      Object.assign(m, { x: [x, 0], y: [y, 0], tail: [x, 0], tailY: [y, 0] });
      draw();
    };
    wake.current = () => {
      if (calm()) settle();
      else if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(step);
      }
    };
    const ro = new ResizeObserver(settle);
    ro.observe(el);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    k.current.day = day;
    wake.current();
  }, [day]);

  const drag = (e: PointerEvent) => {
    const box = grid.current?.getBoundingClientRect();
    if (!box || !held.current) return;
    const x = Math.max(0, Math.min(box.width - 1, e.clientX - box.left));
    const y = Math.max(0, Math.min(box.height - 1, e.clientY - box.top));
    k.current.finger = [x, y];
    const next =
      Math.floor((x / box.width) * 7) + 1 + Math.floor((y / box.height) * (days / 7)) * 7;
    if (next !== day) pick(next);
    wake.current();
  };
  const drop = () => {
    held.current = false;
    wake.current();
  };
  const key = (e: KeyboardEvent) => {
    const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    const next = e.key === "Home" ? 1 : e.key === "End" ? days : by && day + by;
    if (!next) return;
    e.preventDefault();
    if (next < 1 || next > days) return;
    pick(next);
    grid.current?.querySelectorAll("button")[next - 1]?.focus();
  };

  return (
    <div
      ref={grid}
      className={s.days}
      role="radiogroup"
      aria-label="Day of the month"
      onKeyDown={key}
      onPointerDown={(e) => {
        if (e.button) return;
        held.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag(e);
      }}
      onPointerMove={drag}
      onPointerUp={drop}
      onPointerCancel={drop}
      onLostPointerCapture={drop}
    >
      <svg aria-hidden="true">
        <path ref={shape} />
      </svg>
      {Array.from({ length: days }, (_, i) => i + 1).map((d) => (
        // biome-ignore lint/a11y/useSemanticElements: a grid of days with arrow keys in two directions
        <button
          key={d}
          type="button"
          role="radio"
          aria-checked={d === day}
          aria-label={`${d}${nth(d)}${busy.has(d) ? `, ${busy.get(d)} goes out too` : ""}`}
          tabIndex={d === day ? 0 : -1}
          data-busy={busy.has(d)}
          onClick={(e) => e.detail === 0 && pick(d)}
        >
          {d}
        </button>
      ))}
    </div>
  );
}
