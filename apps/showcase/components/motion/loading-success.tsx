"use client";

import { Check, LoaderCircle } from "lucide-react";
import {
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { Button } from "@/components/ui/button";

/**
 * A submit button that shows its work: the label gives way to a spinner while `action` runs,
 * then a check mark rises in with a small pop, then the label comes back. Each state rolls
 * up into the next. All three share one grid cell, so the button never changes width.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
  .drape-loading-success { display: inline-grid; }
}
@keyframes drape-loading-success-spin { to { transform: rotate(1turn); } }
@keyframes drape-loading-success-pop {
  0% { transform: scale(0.4); }
  60% { transform: scale(var(--pop-scale, 1.25)); }
  100% { transform: scale(1); }
}
.drape-loading-success { place-items: center; overflow: clip; }
.drape-loading-success > * {
  grid-area: 1 / 1;
  display: inline-flex;
  align-items: center;
  gap: var(--loading-success-gap, 0.5em);
  transition:
    opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, cubic-bezier(0.22, 1, 0.36, 1)),
    transform var(--dui-duration-slow, 320ms) var(--dui-ease-out, cubic-bezier(0.22, 1, 0.36, 1)),
    filter var(--dui-duration-base, 200ms) var(--dui-ease-out, cubic-bezier(0.22, 1, 0.36, 1));
}
.drape-loading-success svg { width: 0.95em; height: 0.95em; }
/* A roll: what's next waits below and rises in; what's done leaves upward. */
.drape-loading-success > :not([data-on]) { opacity: 0; transform: translateY(80%); filter: blur(2px); }
.drape-loading-success > :has(~ [data-on]) { transform: translateY(-80%); }
.drape-loading-success > [data-phase="done"][data-on] svg { animation: drape-loading-success-pop var(--dui-duration-slow, 400ms) var(--dui-ease-spring, cubic-bezier(0.34, 1.56, 0.64, 1)) calc(var(--dui-duration-fast, 120ms) * 0.5) both; }
.drape-loading-success > [data-on] .drape-loading-success-spin { animation: drape-loading-success-spin 0.8s linear infinite; }
@media (prefers-reduced-motion: reduce) {
  .drape-loading-success > * { transition: opacity var(--dui-duration-fast, 120ms) linear; }
  .drape-loading-success > :not([data-on]) { transform: none; filter: none; }
  .drape-loading-success > [data-phase="done"] svg { animation: none; }
  .drape-loading-success > [data-on] .drape-loading-success-spin { animation-duration: 2.4s; }
}
`;

type Phase = "idle" | "pending" | "done";

type LoadingSuccessProps = Omit<ComponentProps<typeof Button>, "style" | "onClick"> & {
  style?: CSSProperties;
  /** The work to do. The spinner shows until it settles. */
  action: () => Promise<unknown>;
  /** Shown next to the check mark. */
  doneLabel?: ReactNode;
  /** How long the check mark stays, in ms. */
  hold?: number;
};

export function LoadingSuccess({
  action,
  children,
  doneLabel = "Done",
  hold = 1400,
  className = "",
  ...props
}: LoadingSuccessProps) {
  const [phase, setPhase] = useState<Phase>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const run = async () => {
    if (phase !== "idle") return;
    setPhase("pending");
    try {
      await action();
      setPhase("done");
      timer.current = setTimeout(() => setPhase("idle"), hold);
    } catch {
      setPhase("idle");
    }
  };

  return (
    <Button {...props} className={className} aria-busy={phase === "pending"} onClick={run}>
      <style href="drapeui-loading-success" precedence="drapeui">
        {css}
      </style>
      <span className="drape-loading-success">
        <span
          data-phase="idle"
          data-on={phase === "idle" || undefined}
          aria-hidden={phase !== "idle"}
        >
          {children}
        </span>
        <span
          data-phase="pending"
          data-on={phase === "pending" || undefined}
          aria-hidden={phase !== "pending"}
        >
          <LoaderCircle className="drape-loading-success-spin" />
        </span>
        <span
          data-phase="done"
          data-on={phase === "done" || undefined}
          aria-hidden={phase !== "done"}
        >
          <Check /> {doneLabel}
        </span>
      </span>
      <span className="sr-only" aria-live="polite">
        {phase === "pending" ? "Working" : phase === "done" ? doneLabel : ""}
      </span>
    </Button>
  );
}
