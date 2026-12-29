"use client";

import { useEffect, useRef, useState } from "react";
import { type Frame, SIZES, scaleFor, stillFrame } from "./cake-drawing";
import { type Cake, stackFor } from "./cakes";

const toward = (value: number, goal: number, step: number) =>
  value < goal ? Math.min(goal, value + step) : Math.max(goal, value - step);

/**
 * Moves the drawing towards the chosen cake, one small step per frame. Every choice only changes
 * the goal, so a new choice halfway through simply bends the movement.
 */
function advance(old: Frame, cake: Cake, dt: number): { frame: Frame; done: boolean } {
  const f: Frame = {
    ...old,
    rise: { ...old.rise },
    coat: { ...old.coat },
    under: { ...old.under },
  };
  const stack = stackFor(cake.people);
  const top = stack[stack.length - 1];

  if (f.icing !== cake.icing) {
    stack.forEach((cm, i) => {
      if (f.coat[cm] > 0.5) f.under[cm] = f.icing;
      f.coat[cm] = -0.16 * i;
    });
    f.icing = cake.icing;
  }
  if (f.edge !== cake.edge) {
    f.edge = cake.edge;
    f.edgeIn = 0;
  }
  f.edgeIn = toward(f.edgeIn, 1, dt / 0.45);

  let settled = f.edgeIn === 1;
  let smooth = true;
  for (const cm of SIZES) {
    const goal = stack.includes(cm) ? 1 : 0;
    if (goal && f.rise[cm] === 0) {
      f.coat[cm] = 0;
      f.under[cm] = null;
    }
    f.rise[cm] = toward(f.rise[cm], goal, dt / (goal ? 0.6 : 0.4));
    if (f.rise[cm] !== goal) smooth = false;
    if (goal && f.coat[cm] < 1) {
      smooth = false;
      if (f.rise[cm] > 0.85 && f.slice === 0) f.coat[cm] = Math.min(1, f.coat[cm] + dt / 1.05);
    }
  }

  const ready = smooth && f.owner === top && f.filling === cake.filling;
  f.slice = toward(f.slice, ready ? 1 : 0, dt / (ready ? 0.95 : 0.35));
  if (f.slice === 0) {
    f.owner = top;
    f.filling = cake.filling;
  }

  const scale = scaleFor(stack.length);
  f.scale += (scale - f.scale) * (1 - Math.exp(-dt * 7));
  if (Math.abs(scale - f.scale) < 0.002) f.scale = scale;

  settled = settled && ready && f.slice === 1 && f.scale === scale;
  return { frame: f, done: settled };
}

export function useFrame(cake: Cake) {
  const [frame, setFrame] = useState(() => stillFrame(cake));
  const now = useRef(frame);
  const greeted = useRef(false);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      now.current = stillFrame(cake);
      setFrame(now.current);
      return;
    }
    let request = 0;
    let last = 0;
    const run = (time: number) => {
      const dt = last ? Math.min(0.04, (time - last) / 1000) : 0.016;
      last = time;
      const next = advance(now.current, cake, dt);
      now.current = next.frame;
      setFrame(next.frame);
      if (!next.done) request = requestAnimationFrame(run);
    };
    const start = () => {
      if (!greeted.current) {
        // Once, on arrival: the finished cake gets a last turn under the scraper.
        const { icing, coat, under } = now.current;
        now.current = {
          ...now.current,
          coat: { ...coat, 25: 0, 20: -0.16, 15: -0.32 },
          under: { ...under, 25: icing, 20: icing, 15: icing },
        };
        greeted.current = true;
      }
      request = requestAnimationFrame(run);
    };
    const wait = setTimeout(start, greeted.current ? 0 : 900);
    return () => {
      clearTimeout(wait);
      cancelAnimationFrame(request);
    };
  }, [cake]);

  return frame;
}
