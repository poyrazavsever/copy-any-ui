"use client";

import { RotateCcw } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

/**
 * The plumbing every animated infographic shares.
 *
 * `usePlayInView` gives a chart a play state: "idle" (the finished chart, the default and
 * what reduced motion keeps), "pending" (waiting off screen, drawn empty) and "play"
 * (animating to its values). It turns to "play" the first time the chart scrolls into view;
 * `replay()` snaps back to empty and plays again. Charts gate their CSS animations on
 * `data-viz="play"`, so removing and re-adding the attribute restarts them.
 *
 * `useTween` eases a number toward its target for labels that count. `VIZ_PALETTE` is a
 * colour-blind-checked categorical palette with its own dark-mode steps, plus a one-hue
 * sequential ramp, as CSS custom properties on `.drape-viz`.
 */
export type PlayState = "idle" | "pending" | "play";

const REDUCE = "(prefers-reduced-motion: reduce)";
const reduced = () => typeof window !== "undefined" && matchMedia(REDUCE).matches;

export function usePlayInView<T extends Element = HTMLDivElement>(threshold = 0.35) {
  const ref = useRef<T>(null);
  const [state, setState] = useState<PlayState>("idle");
  const timer = useRef(0);

  // Layout effect: the chart is emptied before the first paint, so it never flashes full.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return;
    setState("pending");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        setState("play");
      },
      { threshold },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const replay = useCallback(() => {
    if (reduced()) return;
    clearTimeout(timer.current);
    setState("pending");
    // One beat empty, so the browser sees the animations removed before they come back.
    timer.current = window.setTimeout(() => setState("play"), 60);
  }, []);

  return { ref, state, replay };
}

/**
 * A number that eases to `target` whenever it changes (ease-out quart).
 * `snap` jumps straight there, used while a chart is pending.
 */
export function useTween(
  target: number,
  {
    duration = 1100,
    delay = 0,
    snap = false,
  }: { duration?: number; delay?: number; snap?: boolean } = {},
) {
  const [shown, setShown] = useState(target);
  const current = useRef(target);

  useEffect(() => {
    if (snap || reduced()) {
      current.current = target;
      setShown(target);
      return;
    }
    const from = current.current;
    if (from === target) return;
    let frame = 0;
    let t0 = 0;
    const step = (now: number) => {
      if (!t0) t0 = now;
      const t = Math.min(Math.max(now - t0 - delay, 0) / duration, 1);
      const v = from + (target - from) * (1 - (1 - t) ** 4);
      current.current = v;
      setShown(v);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, duration, delay, snap]);

  return shown;
}

/** Round for SVG attributes, so server and client print the same string. */
export const r2 = (n: number) => Math.round(n * 100) / 100;

/** Categorical slots in a fixed order, light then dark, plus a sequential blue ramp. */
export const VIZ_PALETTE = `
.drape-viz {
  --viz-1: #257de0; --viz-2: #f47230; --viz-3: #00b894; --viz-4: #f2a600;
  --viz-5: #ee7fac; --viz-6: #008a17; --viz-7: #6a4ce2; --viz-8: #ec4647;
  --viz-seq-1: #cfe1f8; --viz-seq-2: #8fbbef; --viz-seq-3: #4b8fe0; --viz-seq-4: #1d5fb8;
}
.dark .drape-viz {
  --viz-1: #338ced; --viz-2: #e76624; --viz-3: #00a888; --viz-4: #d28e05;
  --viz-5: #e24d8b; --viz-6: #0aac23; --viz-7: #9887ef; --viz-8: #eb6263;
  --viz-seq-1: #1a3556; --viz-seq-2: #1f5592; --viz-seq-3: #3479cc; --viz-seq-4: #6aa8f2;
}
`;

export function VizPalette() {
  return (
    <style href="drapeui-viz-palette" precedence="drapeui">
      {VIZ_PALETTE}
    </style>
  );
}

/** The Replay button every chart card carries. Hidden when motion is reduced. */
export function ReplayButton({ onClick }: { onClick: () => void }) {
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={onClick}
      className="shrink-0 text-muted-foreground motion-reduce:hidden"
    >
      <RotateCcw aria-hidden />
      Replay
    </Button>
  );
}
