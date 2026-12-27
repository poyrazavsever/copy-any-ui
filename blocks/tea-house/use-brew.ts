"use client";

import { type PointerEvent, type RefObject, useEffect, useRef, useState } from "react";
import type { Brew, Shape } from "./brew";
import type { Tea } from "./teas";

type Setup = {
  canvas: RefObject<HTMLCanvasElement | null>;
  shape: Shape;
  tea: Tea;
  right: number;
  minutes: number;
  pace: number;
  onMinutes?: (minutes: number) => void;
  onColour?: (light: [number, number, number]) => void;
};

/** Fills the cup when it comes near the window. Until then a picture of it stands there. */
export function useBrew(setup: Setup) {
  const brew = useRef<Brew | null>(null);
  const [live, setLive] = useState(false);
  const latest = useRef(setup);
  useEffect(() => {
    latest.current = setup;
  });

  useEffect(() => {
    const view = latest.current.canvas.current;
    if (!view) return;
    let gone = false;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        import("./brew").then(({ Brew }) => {
          if (gone) return;
          // Somebody may have picked another tea while this was loading.
          const { canvas: _, ...rest } = latest.current;
          try {
            brew.current = new Brew({
              ...rest,
              canvas: view,
              still: matchMedia("(prefers-reduced-motion: reduce)").matches,
              onReady: () => setLive(true),
            });
          } catch {
            // No canvas: the picture stays, the controls keep working.
          }
        });
      },
      { rootMargin: "300px" },
    );
    near.observe(view);
    return () => {
      gone = true;
      near.disconnect();
      brew.current?.close();
      brew.current = null;
    };
  }, []);

  const hand = useRef<{ x: number; y: number; t: number } | null>(null);
  const spoon = {
    onPointerMove(e: PointerEvent<HTMLElement>) {
      const box = e.currentTarget.getBoundingClientRect();
      const [x, y] = [(e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height];
      const old = hand.current;
      hand.current = { x, y, t: e.timeStamp };
      if (!old || e.timeStamp - old.t > 120) return;
      const dt = Math.max(8, e.timeStamp - old.t) / 1000;
      brew.current?.stir(x, y, (x - old.x) / dt, (y - old.y) / dt);
    },
    onPointerLeave() {
      hand.current = null;
    },
    onPointerUp() {
      hand.current = null;
    },
  };
  return { brew, live, spoon };
}
