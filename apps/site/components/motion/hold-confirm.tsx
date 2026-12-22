"use client";

import { type ComponentProps, type ReactNode, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

/**
 * A button for actions that are hard to undo: press and hold, and the button fills up like
 * a glass of water, a gentle wave on top. Let go early and it drains; hold until it's full
 * and it confirms. The label inside the water turns light, so it stays readable all the
 * way. Works with a mouse, a finger, and the keyboard (hold Space or Enter).
 */
const WAVE = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 8' preserveAspectRatio='none'%3E%3Cpath d='M0 4 Q10 0 20 4 T40 4 V8 H0Z'/%3E%3C/svg%3E")`;

const css = `
@layer theme, base, components, utilities;
@layer components {
  .drape-hold { position: relative; }
  .drape-hold-label { display: inline-grid; }
  .drape-hold-water { position: absolute; }
}
@keyframes drape-hold-wave { to { -webkit-mask-position: 40px 0; mask-position: 40px 0; } }
.drape-hold { isolation: isolate; overflow: clip; touch-action: none; -webkit-user-select: none; user-select: none; }
.drape-hold-label > * { grid-area: 1 / 1; display: inline-flex; align-items: center; justify-content: center; gap: inherit; }
.drape-hold-label > * { transition: opacity var(--dui-duration-base, 200ms), transform var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out); }
.drape-hold-label > [aria-hidden="true"] { opacity: 0; transform: translateY(40%); }
/* The water: a full-size layer that rises from below. Its label moves the other way by the
   same amount, so the light text stays exactly over the dark one. */
.drape-hold-water, .drape-hold-water > .drape-hold-label {
  transition: transform calc(var(--dui-duration-slow, 320ms) * 2) var(--dui-ease-in-out, ease-in-out);
}
.drape-hold-water {
  inset: -8px 0 0 0; z-index: 1; pointer-events: none; overflow: clip;
  color: var(--hold-text, #fff);
  transform: translateY(100%);
}
/* The body of the water, and the wave crest on top of it, drifting sideways. */
.drape-hold-water::before {
  content: ""; position: absolute; inset: 8px 0 0 0; z-index: -1;
  background: var(--hold-fill, var(--destructive));
}
.drape-hold-water::after {
  content: ""; position: absolute; left: 0; right: 0; top: 0; height: 8.5px; z-index: -1;
  background: var(--hold-fill, var(--destructive));
  -webkit-mask: ${WAVE} 0 0 / 40px 8.5px repeat-x;
  mask: ${WAVE} 0 0 / 40px 8.5px repeat-x;
  animation: drape-hold-wave 900ms linear infinite;
}
.drape-hold-water > .drape-hold-label { position: absolute; inset: 8px 0 0 0; display: grid; place-items: center; transform: translateY(calc(-100% - 8px)); }
.drape-hold[data-holding] .drape-hold-water,
.drape-hold[data-holding] .drape-hold-water > .drape-hold-label { transform: none; transition: transform var(--hold-ms) cubic-bezier(0.3, 0, 0.7, 1); }
.drape-hold[data-done] .drape-hold-water,
.drape-hold[data-done] .drape-hold-water > .drape-hold-label { transform: none; transition: none; }
.drape-hold[data-done] .drape-hold-water::after { visibility: hidden; }
@media (prefers-reduced-motion: reduce) {
  .drape-hold-water::after { animation: none; }
  .drape-hold[data-holding] .drape-hold-water,
  .drape-hold[data-holding] .drape-hold-water > .drape-hold-label { transition-timing-function: steps(4, end); }
}
`;

type HoldConfirmProps = Omit<ComponentProps<typeof Button>, "onClick" | "children"> & {
  children: ReactNode;
  /** Shown once confirmed. */
  doneLabel?: ReactNode;
  /** How long to hold, in ms. */
  hold?: number;
  /** Optional words that take turns while holding, e.g. ["Keep holding", "Almost"]. */
  prompts?: ReactNode[];
  onConfirm: () => void;
};

export function HoldConfirm({
  children,
  doneLabel = "Done",
  hold = 1200,
  prompts = [],
  onConfirm,
  className = "",
  style,
  ...props
}: HoldConfirmProps) {
  const [holding, setHolding] = useState(false);
  const [done, setDone] = useState(false);
  const [step, setStep] = useState(-1);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const ticker = useRef<ReturnType<typeof setInterval>>(undefined);
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      clearInterval(ticker.current);
    },
    [],
  );

  const start = () => {
    if (done || holding) return;
    setHolding(true);
    if (prompts.length) {
      let i = 0;
      setStep(0);
      ticker.current = setInterval(
        () => setStep(Math.min(++i, prompts.length - 1)),
        hold / prompts.length,
      );
    }
    timer.current = setTimeout(() => {
      clearInterval(ticker.current);
      setStep(-1);
      setHolding(false);
      setDone(true);
      onConfirm();
    }, hold);
  };
  const stop = () => {
    clearTimeout(timer.current);
    clearInterval(ticker.current);
    setStep(-1);
    setHolding(false);
  };

  // Both labels share one cell, so the button keeps its width when it changes.
  const label = (
    <span className="drape-hold-label">
      <span aria-hidden={done || step >= 0}>{children}</span>
      {prompts.map((p, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: fixed list, position is identity
        <span key={i} aria-hidden={step !== i}>
          {p}
        </span>
      ))}
      <span aria-hidden={!done}>{doneLabel}</span>
    </span>
  );

  return (
    <Button
      {...props}
      className={`drape-hold ${className}`}
      style={{ ...style, ["--hold-ms" as string]: `${hold}ms` }}
      data-holding={holding || undefined}
      data-done={done || undefined}
      aria-description="Press and hold to confirm"
      onPointerDown={(e) => {
        if (e.button === 0) start();
      }}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          if (!e.repeat) start();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === " " || e.key === "Enter") stop();
      }}
      onBlur={stop}
    >
      <style href="drapeui-hold-confirm" precedence="drapeui">
        {css}
      </style>
      {label}
      <span aria-hidden className="drape-hold-water">
        {label}
      </span>
      <span className="sr-only" aria-live="polite">
        {done ? doneLabel : ""}
      </span>
    </Button>
  );
}
