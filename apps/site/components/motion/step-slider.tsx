"use client";

import { type CSSProperties, useRef, useState } from "react";

/**
 * A slider with a few fixed stops that feels like it clicks into them. While you drag, the
 * thumb follows your finger freely, and each stop you cross gives a small pop: the tick
 * jumps, the thumb squashes for a beat (and on phones that support it, a 6ms vibration).
 * Let go and the thumb springs onto the nearest stop, overshooting a hair and settling, the
 * way a detent does. Arrow keys move stop to stop with the same spring; Home and End go to
 * the ends. The overshoot curve is its own, `--step-ease`, so it bounces even when the theme's
 * spring is calm.
 */
const css = `
.drape-step { position: relative; touch-action: pan-y; user-select: none; -webkit-user-select: none; padding: 0 0.75rem; }
.drape-step__track { position: relative; container-type: inline-size; height: 2.75rem; cursor: pointer; }
.drape-step__rail { position: absolute; left: 0; right: 0; top: 50%; height: 6px; margin-top: -3px; border-radius: 9999px; background: currentColor; opacity: 0.12; }
.drape-step__fill { position: absolute; left: 0; right: 0; top: 50%; height: 6px; margin-top: -3px; border-radius: 9999px; transform-origin: left;
  background: var(--step-accent, var(--primary, currentColor)); transform: scaleX(var(--p)); }
.drape-step__lane { position: absolute; top: 0; bottom: 0; left: 0; width: 0; pointer-events: none; transform: translateX(calc(var(--p) * 100cqw)); }
.drape-step:not([data-drag]) .drape-step__lane, .drape-step:not([data-drag]) .drape-step__fill {
  transition: transform calc(var(--dui-duration-slow, 400ms) * 1.3) var(--step-ease, cubic-bezier(0.34, 1.7, 0.5, 1)); }
.drape-step__tick { position: absolute; top: 50%; width: 6px; height: 6px; translate: -50% -50%; border-radius: 9999px; background: var(--background, #fff); opacity: 0.9; }
.drape-step__tick[data-pop] { animation: drape-step-pop var(--dui-duration-slow, 400ms) var(--dui-ease-out, ease-out); }
@keyframes drape-step-pop { 30% { transform: scale(2.2); } }
.drape-step__thumb { position: absolute; top: 50%; left: 0; translate: -50% -50%; pointer-events: auto; outline: none; cursor: grab;
  transition: box-shadow var(--dui-duration-base, 200ms) ease-out; }
.drape-step__thumb:focus-visible { box-shadow: 0 0 0 2px var(--background, #fff), 0 0 0 4px var(--ring, #888); }
/* Two identical keyframes, swapped on each stop, so the squash restarts without remounting the focused thumb. */
.drape-step__thumb[data-pop] { animation: drape-step-squash-a var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out); }
.drape-step__thumb[data-pop="b"] { animation-name: drape-step-squash-b; }
@keyframes drape-step-squash-a { 40% { transform: scale(1.18, 0.84); } }
@keyframes drape-step-squash-b { 40% { transform: scale(1.18, 0.84); } }
.drape-step__label { transition: color var(--dui-duration-base, 200ms) ease-out, transform var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out); }
.drape-step__label[aria-current="true"] { transform: translateY(-2px); }
@media (prefers-reduced-motion: reduce) {
  .drape-step:not([data-drag]) .drape-step__lane, .drape-step:not([data-drag]) .drape-step__fill { transition: none; }
  .drape-step__tick[data-pop], .drape-step__thumb[data-pop] { animation: none; }
}
`;

export interface Stop {
  label: string;
}

export function StepSlider({
  stops,
  index,
  onChange,
  label,
  className = "",
}: {
  stops: Stop[];
  index: number;
  onChange: (i: number) => void;
  label: string;
  className?: string;
}) {
  const last = stops.length - 1;
  const [dragP, setDragP] = useState<number | null>(null);
  const [pop, setPop] = useState({ i: -1, n: 0 });
  const track = useRef<HTMLDivElement>(null);
  const p = dragP ?? index / last;
  const near = Math.round(p * last);

  const at = (clientX: number) => {
    const r = track.current?.getBoundingClientRect();
    if (!r) return 0;
    return Math.max(0, Math.min(1, (clientX - r.left) / r.width));
  };
  const crossed = (i: number, touch: boolean) => {
    setPop((s) => ({ i, n: s.n + 1 }));
    if (touch) navigator.vibrate?.(6);
  };

  return (
    <div className={`drape-step ${className}`} data-drag={dragP !== null ? "" : undefined}>
      <style href="drapeui-step-slider" precedence="drapeui">
        {css}
      </style>
      <div
        ref={track}
        className="drape-step__track"
        style={{ "--p": Math.round(p * 1000) / 1000 } as CSSProperties}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          (e.currentTarget.querySelector("[role=slider]") as HTMLElement | null)?.focus();
          const q = at(e.clientX);
          if (e.target instanceof HTMLElement && e.target.closest("[role=slider]")) setDragP(q);
          else {
            const i = Math.round(q * last);
            if (i !== index) crossed(i, e.pointerType === "touch");
            onChange(i);
            setDragP(null);
            (e.currentTarget as HTMLElement).dataset.press = "1";
          }
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.dataset.press) {
            delete e.currentTarget.dataset.press;
            setDragP(at(e.clientX));
            return;
          }
          if (dragP === null) return;
          const q = at(e.clientX);
          const i = Math.round(q * last);
          if (i !== Math.round(dragP * last)) crossed(i, e.pointerType === "touch");
          setDragP(q);
        }}
        onPointerUp={(e) => {
          delete e.currentTarget.dataset.press;
          if (dragP === null) return;
          onChange(Math.round(dragP * last));
          setDragP(null);
        }}
        onPointerCancel={(e) => {
          delete e.currentTarget.dataset.press;
          setDragP(null);
        }}
      >
        <span className="drape-step__rail" />
        <span className="drape-step__fill" />
        {stops.map((s, i) => (
          <span
            key={`${s.label}-${i === pop.i ? pop.n : 0}`}
            className="drape-step__tick"
            data-pop={i === pop.i ? "" : undefined}
            style={{ left: `${Math.round((i / last) * 10000) / 100}%` }}
          />
        ))}
        <div className="drape-step__lane">
          <span
            role="slider"
            tabIndex={0}
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={last}
            aria-valuenow={index}
            aria-valuetext={stops[index]?.label}
            data-pop={pop.n === 0 ? undefined : pop.n % 2 ? "a" : "b"}
            className="drape-step__thumb block size-6 rounded-full border-[3px] bg-background shadow-md"
            style={{ borderColor: "var(--step-accent, var(--primary))" }}
            onKeyDown={(e) => {
              const map: Record<string, number> = {
                ArrowRight: index + 1,
                ArrowUp: index + 1,
                ArrowLeft: index - 1,
                ArrowDown: index - 1,
                Home: 0,
                End: last,
              };
              if (e.key in map) {
                e.preventDefault();
                const i = Math.max(0, Math.min(last, map[e.key]));
                if (i !== index) {
                  crossed(i, false);
                  onChange(i);
                }
              }
            }}
          />
        </div>
      </div>
      <div className="relative mt-1 h-5 text-xs" aria-hidden>
        {stops.map((s, i) => (
          <span
            key={s.label}
            aria-current={i === near}
            className={`drape-step__label absolute top-0 whitespace-nowrap ${i === near ? "font-semibold text-foreground" : "text-muted-foreground"}`}
            style={{
              left: `${Math.round((i / last) * 10000) / 100}%`,
              translate: i === 0 ? "0" : i === last ? "-100%" : "-50%",
            }}
          >
            {s.label}
          </span>
        ))}
      </div>
    </div>
  );
}
