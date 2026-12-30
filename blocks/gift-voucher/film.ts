"use client";

import { type RefObject, useCallback, useEffect, useRef } from "react";

const LENGTH = 3300;
const SWING = "cubic-bezier(0.6, 0, 0.2, 1)";
const SETTLE = "cubic-bezier(0.3, 0.7, 0.2, 1)";
const DROP = "cubic-bezier(0.55, 0, 0.3, 1)";

// One film, eleven parts. Every part runs the full length, so the whole thing can turn round at any moment.
const turn = (deg: number) => `perspective(1700px) rotateX(${deg}deg)`;
const spin = (deg: number) => `perspective(1700px) rotateY(${deg}deg)`;

const PARTS: Record<string, Keyframe[]> = {
  foot: [
    { offset: 0, transform: turn(0), easing: SWING },
    { offset: 0.2, transform: turn(180) },
    { offset: 1, transform: turn(180) },
  ],
  head: [
    { offset: 0, transform: turn(0) },
    { offset: 0.14, transform: turn(0), easing: SWING },
    { offset: 0.35, transform: turn(-180) },
    { offset: 1, transform: turn(-180) },
  ],
  shade: [
    { offset: 0, opacity: 0 },
    { offset: 0.1, opacity: 0.22 },
    { offset: 0.35, opacity: 0 },
    { offset: 1, opacity: 0 },
  ],
  ground: [
    { offset: 0, opacity: 1, transform: "scaleY(1)", easing: SWING },
    { offset: 0.3, opacity: 0, transform: "scaleY(0.4)" },
    { offset: 1, opacity: 0, transform: "scaleY(0.4)" },
  ],
  card: [
    { offset: 0, transform: "translateY(0)" },
    { offset: 0.33, transform: "translateY(0)", easing: SETTLE },
    { offset: 0.5, transform: "translateY(-35.5%)" },
    { offset: 0.53, transform: "translateY(-35.5%)", easing: DROP },
    { offset: 0.68, transform: "translateY(0)" },
    { offset: 1, transform: "translateY(0)" },
  ],
  rig: [
    { offset: 0, transform: `translateY(0) ${spin(0)}` },
    { offset: 0.33, transform: `translateY(0) ${spin(0)}`, easing: SETTLE },
    { offset: 0.5, transform: `translateY(15.6%) ${spin(0)}` },
    { offset: 0.66, transform: `translateY(15.6%) ${spin(0)}`, easing: SWING },
    { offset: 0.83, transform: `translateY(0) ${spin(0)}`, easing: "ease-in" },
    { offset: 0.91, transform: `translateY(0) ${spin(90)}` },
    { offset: 1, transform: `translateY(0) ${spin(90)}` },
  ],
  pouch: [
    { offset: 0, opacity: 0, transform: "translateY(45%)" },
    { offset: 0.33, opacity: 0, transform: "translateY(45%)", easing: SETTLE },
    { offset: 0.42, opacity: 1 },
    { offset: 0.5, opacity: 1, transform: "translateY(0)" },
    { offset: 1, opacity: 1, transform: "translateY(0)" },
  ],
  flapUp: [
    { offset: 0, transform: turn(180) },
    { offset: 0.68, transform: turn(180), easing: "ease-in" },
    { offset: 0.74, transform: turn(90) },
    { offset: 1, transform: turn(90) },
  ],
  flapDown: [
    { offset: 0, transform: turn(90) },
    { offset: 0.74, transform: turn(90), easing: "cubic-bezier(0.2, 0.7, 0.3, 1)" },
    { offset: 0.82, transform: turn(0) },
    { offset: 1, transform: turn(0) },
  ],
  front: [
    { offset: 0, transform: spin(-90) },
    { offset: 0.91, transform: spin(-90), easing: "cubic-bezier(0.15, 0.7, 0.3, 1)" },
    { offset: 1, transform: spin(0) },
  ],
};

/** Plays the elements marked data-part inside the scene, forwards to seal and backwards to open. */
export function useFilm(scene: RefObject<HTMLElement | null>) {
  const reel = useRef<Animation[]>([]);

  useEffect(
    () => () => {
      for (const a of reel.current) a.cancel();
      reel.current = [];
    },
    [],
  );

  return useCallback(
    (sealed: boolean) => {
      const el = scene.current;
      if (!el) return;
      if (!reel.current.length) {
        if (!sealed) return;
        for (const node of el.querySelectorAll<HTMLElement>("[data-part]")) {
          const a = node.animate(PARTS[node.dataset.part ?? ""] ?? [], {
            duration: LENGTH,
            fill: "both",
          });
          a.pause();
          reel.current.push(a);
        }
      }
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      for (const a of reel.current) {
        if (still) {
          a.pause();
          a.currentTime = sealed ? LENGTH : 0;
        } else {
          a.playbackRate = sealed ? 1 : -1.7;
          a.play();
        }
      }
    },
    [scene],
  );
}
