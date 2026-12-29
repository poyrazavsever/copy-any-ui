"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { ProduceId } from "./shop";

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const ended = (a: Animation) => a.finished.catch(() => undefined);

/** Starts a new movement from wherever the element is right now, so it can always be interrupted. */
function move(el: Element, frames: Keyframe[], options: KeyframeAnimationOptions) {
  const { transform, opacity } = getComputedStyle(el);
  const old = el.getAnimations();
  const next = el.animate([{ transform, opacity }, ...frames], { fill: "both", ...options });
  for (const a of old) a.cancel();
  return ended(next);
}

/** The crate leans over and everything rolls out over its lower side. */
function tip(box: Element, side: number, wait: number) {
  const pieces = [...box.querySelectorAll("[data-piece]")];
  return Promise.all([
    move(box, [{ transform: `translateY(-7%) rotate(${side * 34}deg)`, opacity: 1 }], {
      duration: 300,
      delay: wait,
      easing: "cubic-bezier(.45,0,.25,1)",
    }),
    ...pieces.map((p, i) => {
      const far = side * (225 + (i % 4) * 16);
      const down = 95 + (i % 3) * 22;
      return move(
        p,
        [
          {
            transform: `translate(${side * 90}px, -34px) rotate(${side * 60}deg)`,
            opacity: 1,
            offset: 0.45,
          },
          {
            transform: `translate(${far}px, ${down}px) rotate(${side * 190}deg)`,
            opacity: 0,
          },
        ],
        { duration: 360, delay: wait + 110 + (i % 7) * 14, easing: "ease-in" },
      );
    }),
  ]);
}

/** The crate rocks back level while the new produce drops in from above. */
function fill(box: Element, side: number) {
  const pieces = [...box.querySelectorAll("[data-piece]")];
  return Promise.all([
    move(
      box,
      [
        { transform: `rotate(${side * -5}deg)`, offset: 0.5, easing: "ease-in-out" },
        { transform: `rotate(${side * 2}deg)`, offset: 0.75, easing: "ease-in-out" },
        { transform: "rotate(0deg)" },
      ],
      { duration: 560, easing: "cubic-bezier(.3,0,.3,1)" },
    ),
    ...pieces.map((p, i) => {
      for (const a of p.getAnimations()) a.cancel();
      const turn = (i % 2 ? 1 : -1) * 50;
      const from = ((i * 7) % 5) * 8 - 16;
      const drop = p.animate(
        [
          {
            transform: `translate(${from}px, -190px) rotate(${turn}deg)`,
            opacity: 0,
            easing: "cubic-bezier(.5,0,.9,.6)",
          },
          {
            transform: "translate(0px, 0px) rotate(0deg)",
            opacity: 1,
            offset: 0.58,
            easing: "cubic-bezier(.2,.6,.4,1)",
          },
          {
            transform: `translate(0px, -9px) rotate(${turn / -9}deg)`,
            opacity: 1,
            offset: 0.78,
            easing: "cubic-bezier(.6,0,.8,.4)",
          },
          { transform: "translate(0px, 0px) rotate(0deg)", opacity: 1 },
        ],
        {
          duration: 520,
          delay: 90 + Math.round((i / pieces.length) * 260),
          fill: "backwards",
        },
      );
      return ended(drop);
    }),
  ]);
}

/**
 * Gives back what lies in the crate at the moment. When `id` changes the crate tips, and only then
 * shows the new produce. Moving on quickly never queues up: an empty crate fills with the latest.
 */
export function useTipping(id: ProduceId, slot: number) {
  const [shown, setShown] = useState(id);
  const box = useRef<HTMLDivElement>(null);
  const now = useRef(id);
  const target = useRef(id);
  const busy = useRef(false);
  const wake = useRef<(() => void) | null>(null);

  useEffect(() => {
    target.current = id;
    wake.current?.();
    if (busy.current || now.current === id) return;
    if (calm()) {
      now.current = id;
      setShown(id);
      return;
    }
    const side = slot % 2 ? 1 : -1;

    const run = async () => {
      busy.current = true;
      while (box.current && now.current !== target.current) {
        await tip(box.current, side, slot * 30);
        if (!box.current) break;
        now.current = target.current;
        flushSync(() => setShown(now.current));
        const changed = new Promise<void>((ok) => {
          wake.current = () => {
            if (target.current !== now.current) ok();
          };
        });
        await Promise.race([fill(box.current, side), changed]);
        wake.current = null;
      }
      busy.current = false;
    };
    run();
  }, [id, slot]);

  return { shown, box };
}
