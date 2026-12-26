"use client";

import { type RefObject, useEffect, useRef, useState } from "react";
import type { FormId } from "./forms";
import type { Lens } from "./lens";

type Setup = {
  canvas: RefObject<HTMLCanvasElement | null>;
  frame: RefObject<HTMLElement | null>;
  form: FormId;
  drop?: boolean;
  onScale?: (zoom: number, frameWidth: number) => void;
};

/**
 * Starts the microscope when it comes near the window and gives back the handlers that turn the
 * creature with a finger, a mouse or the arrow keys. `live` stays false without WebGL: then the
 * drawn pictures under the canvas do the work.
 */
export function useLens(setup: Setup) {
  const lens = useRef<Lens | null>(null);
  const [live, setLive] = useState(false);
  const first = useRef(setup);

  useEffect(() => {
    const { canvas, frame, form, drop, onScale } = first.current;
    if (!canvas.current || !frame.current) return;
    const [view, box] = [canvas.current, frame.current];
    let gone = false;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        import("./lens").then(({ Lens }) => {
          if (gone) return;
          try {
            lens.current = new Lens({
              canvas: view,
              frame: box,
              form,
              drop,
              onScale,
              still: matchMedia("(prefers-reduced-motion: reduce)").matches,
              onReady: () => setLive(true),
              onLost: () => {
                lens.current = null;
                setLive(false);
              },
            });
          } catch {
            // No WebGL: the still pictures stay.
          }
        });
      },
      { rootMargin: "400px" },
    );
    near.observe(view);
    return () => {
      gone = true;
      near.disconnect();
      lens.current?.close();
      lens.current = null;
    };
  }, []);

  const hand = useRef<{ x: number; y: number; t: number; vx: number; vy: number } | null>(null);
  const turn = {
    onPointerDown(e: React.PointerEvent<HTMLElement>) {
      if (e.button) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      hand.current = { x: e.clientX, y: e.clientY, t: e.timeStamp, vx: 0, vy: 0 };
      lens.current?.grab();
    },
    onPointerMove(e: React.PointerEvent<HTMLElement>) {
      const h = hand.current;
      if (!h) return;
      const per = 4.4 / e.currentTarget.clientWidth;
      const [dx, dy] = [(e.clientX - h.x) * per, (e.clientY - h.y) * per];
      const dt = Math.max(1, e.timeStamp - h.t) / 1000;
      const mix = Math.min(1, dt * 22);
      hand.current = {
        x: e.clientX,
        y: e.clientY,
        t: e.timeStamp,
        vx: h.vx + (dx / dt - h.vx) * mix,
        vy: h.vy + (dy / dt - h.vy) * mix,
      };
      lens.current?.drag(dx, dy);
    },
    onPointerUp(e: React.PointerEvent<HTMLElement>) {
      const h = hand.current;
      hand.current = null;
      if (!h) return;
      const rested = e.timeStamp - h.t > 90;
      lens.current?.release(rested ? 0 : h.vx, rested ? 0 : h.vy);
    },
    onPointerCancel() {
      hand.current = null;
      lens.current?.release(0, 0);
    },
    onKeyDown(e: React.KeyboardEvent) {
      const step = (
        {
          ArrowLeft: [-1.2, 0],
          ArrowRight: [1.2, 0],
          ArrowUp: [0, -1.2],
          ArrowDown: [0, 1.2],
        } as Record<string, [number, number]>
      )[e.key];
      if (!step) return;
      e.preventDefault();
      lens.current?.nudge(...step);
    },
  };
  return { lens, live, turn };
}
