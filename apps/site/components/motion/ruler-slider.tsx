"use client";

import { type CSSProperties, type ReactNode, useRef, useState } from "react";

/**
 * A scrubber drawn as a ruler: a row of fine ticks with a line for the thumb. The ticks
 * nearest the line stand taller, like a magnifier sliding along the scale, and a bubble
 * above the line says the value in words. While you drag or the slider has focus the bubble
 * lifts and grows; it never runs past either end. `marks` are values drawn as accent ticks
 * (chapters, cue points). It is a real `role="slider"`: arrows step, Shift+arrows and
 * Page Up/Down jump, Home and End go to the ends.
 */
const css = `
.drape-ruler { position: relative; container-type: inline-size; outline: none; touch-action: pan-y; user-select: none; -webkit-user-select: none; cursor: ew-resize; padding-top: 3.25rem; }
.drape-ruler__ticks { display: flex; justify-content: space-between; align-items: flex-end; height: 2.75rem; }
.drape-ruler__tick { width: 1.5px; height: 100%; border-radius: 1px; background: currentColor; opacity: 0.32; transform-origin: bottom; transform: scaleY(var(--s, 0.3));
  transition: transform var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out), opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out); }
.drape-ruler__tick[data-mark] { background: var(--ruler-accent, var(--primary, currentColor)); opacity: 0.9; }
.drape-ruler__tick[data-near] { opacity: 0.85; }
.drape-ruler__rail { position: absolute; top: 0; bottom: 0; left: 0; width: 0; pointer-events: none; transform: translateX(calc(var(--pn) * 100cqw)); }
.drape-ruler[data-anim] .drape-ruler__rail { transition: transform var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out); }
.drape-ruler__line { position: absolute; bottom: -0.25rem; left: -1px; width: 2px; height: 3.5rem; border-radius: 2px; background: var(--ruler-accent, var(--primary, currentColor)); }
.drape-ruler__bubble { position: absolute; top: 0; left: 0; transform: translateX(calc(var(--p) * -1)) translateY(6px) scale(0.94); transform-origin: var(--p) 100%;
  white-space: nowrap; transition: transform var(--dui-duration-base, 200ms) var(--dui-ease-spring, cubic-bezier(0.34, 1.4, 0.64, 1)); }
.drape-ruler[data-active] .drape-ruler__bubble { transform: translateX(calc(var(--p) * -1)) translateY(0) scale(1); }
@media (prefers-reduced-motion: reduce) {
  .drape-ruler__tick, .drape-ruler__bubble, .drape-ruler[data-anim] .drape-ruler__rail { transition: none; }
}
`;

const r3 = (n: number) => Math.round(n * 1000) / 1000;

export function RulerSlider({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  ticks = 60,
  marks = [],
  label,
  valueText,
  bubble,
  className = "",
  style,
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** How many tick gaps the ruler has. */
  ticks?: number;
  marks?: number[];
  label: string;
  /** What a screen reader hears: "18 minutes 20 seconds". */
  valueText?: (v: number) => string;
  /** What the bubble shows; defaults to the value. */
  bubble?: (v: number) => ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  const [active, setActive] = useState(false);
  const [anim, setAnim] = useState(false);
  const dragging = useRef(false);
  const range = max - min;
  const p = (value - min) / range;
  const clamp = (v: number) => Math.max(min, Math.min(max, Math.round(v / step) * step));
  const markTicks = new Set(marks.map((m) => Math.round(((m - min) / range) * ticks)));

  const fromX = (el: HTMLElement, clientX: number) => {
    const r = el.getBoundingClientRect();
    return clamp(min + ((clientX - r.left) / r.width) * range);
  };

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={valueText?.(value)}
      data-active={active ? "" : undefined}
      data-anim={anim ? "" : undefined}
      className={`drape-ruler ${className}`}
      style={{ "--p": `${r3(p * 100)}%`, "--pn": r3(p), ...style } as CSSProperties}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
      onKeyDown={(e) => {
        const big = Math.max(step, Math.round(range / 10 / step) * step);
        const by = e.shiftKey ? big : step;
        const map: Record<string, number> = {
          ArrowRight: value + by,
          ArrowUp: value + by,
          ArrowLeft: value - by,
          ArrowDown: value - by,
          PageUp: value + big,
          PageDown: value - big,
          Home: min,
          End: max,
        };
        if (e.key in map) {
          e.preventDefault();
          setAnim(true);
          onChange(clamp(map[e.key]));
        }
      }}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        dragging.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        e.currentTarget.focus();
        setActive(true);
        setAnim(true);
        onChange(fromX(e.currentTarget, e.clientX));
      }}
      onPointerMove={(e) => {
        if (!dragging.current) return;
        setAnim(false);
        onChange(fromX(e.currentTarget, e.clientX));
      }}
      onPointerUp={() => {
        dragging.current = false;
      }}
      onPointerCancel={() => {
        dragging.current = false;
      }}
    >
      <style href="drapeui-ruler-slider" precedence="drapeui">
        {css}
      </style>
      <div className="drape-ruler__ticks" aria-hidden>
        {Array.from({ length: ticks + 1 }, (_, i) => {
          const d = Math.abs(i / ticks - p) * ticks;
          const near = Math.max(0, 1 - d / 5);
          const mark = markTicks.has(i);
          return (
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: ticks are positional
              key={i}
              className="drape-ruler__tick"
              data-mark={mark ? "" : undefined}
              data-near={near > 0 ? "" : undefined}
              style={{ "--s": r3((mark ? 0.5 : 0.28) + near * 0.62) } as CSSProperties}
            />
          );
        })}
      </div>
      <div className="drape-ruler__rail" aria-hidden>
        <span className="drape-ruler__line" />
        <div className="drape-ruler__bubble rounded-lg border bg-popover px-2.5 py-1.5 text-xs text-popover-foreground shadow-md">
          {bubble ? bubble(value) : value}
        </div>
      </div>
    </div>
  );
}
