"use client";

import { type CSSProperties, type ElementType, useEffect, useRef, useState } from "react";

/**
 * A word that comes apart and puts itself back: on hover or focus of the link or button
 * around it, each letter flies off on its own path, spinning a little, and drops back into
 * place a beat later. The paths are fixed per letter, so they're the same on the server
 * and in the browser. Change `run` to play it from outside (a Replay button, a tap).
 * Screen readers get the plain word; with reduced motion nothing moves.
 */
const css = `
.drape-scatter { display: inline-block; white-space: nowrap; }
.drape-scatter > span[aria-hidden] > span { display: inline-block; }
.drape-scatter > span[data-run] > span {
  animation: drape-scatter calc(var(--dui-duration-slow, 320ms) * 3.2) var(--dui-ease-in-out, cubic-bezier(0.65, 0, 0.35, 1)) both;
  animation-delay: calc(var(--i) * var(--dui-stagger, 40ms) * 0.4); }
@keyframes drape-scatter {
  0% { transform: none; }
  38%, 46% { transform: translate(var(--dx), var(--dy)) rotate(var(--r)) scale(var(--s)); opacity: 0.55; }
  100% { transform: none; }
}
@media (prefers-reduced-motion: reduce) { .drape-scatter > span[data-run] > span { animation: none; } }
`;

/** A fixed pseudo-random number in [0, 1) for a letter. */
const rand = (i: number, salt: number) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};
const r2 = (n: number) => Math.round(n * 100) / 100;

interface ScatterLettersProps {
  text: string;
  as?: ElementType;
  /** How far letters fly, in em. */
  spread?: number;
  /** Change it to play again. */
  run?: number;
  className?: string;
}

export function ScatterLetters({
  text,
  as: Tag = "span",
  spread = 1.2,
  run = 0,
  className = "",
}: ScatterLettersProps) {
  const root = useRef<HTMLElement>(null);
  const [play, setPlay] = useState(0);
  const busyUntil = useRef(0);

  // Hover and focus on the surrounding link or button.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const host = el.closest<HTMLElement>("a, button") ?? el;
    const go = () => {
      if (performance.now() < busyUntil.current) return;
      busyUntil.current = performance.now() + 1100;
      setPlay((p) => p + 1);
    };
    host.addEventListener("pointerenter", go);
    host.addEventListener("focusin", go);
    return () => {
      host.removeEventListener("pointerenter", go);
      host.removeEventListener("focusin", go);
    };
  }, []);

  const total = play + run;
  return (
    <Tag ref={root} className={`drape-scatter ${className}`}>
      <style href="drapeui-scatter-letters" precedence="drapeui">
        {css}
      </style>
      <span className="sr-only">{text}</span>
      <span key={total} aria-hidden data-run={total > 0 ? "" : undefined}>
        {Array.from(text).map((c, i) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: letters of a fixed word
            key={i}
            style={
              {
                "--i": i,
                "--dx": `${r2((rand(i, 1) * 2 - 1) * spread)}em`,
                "--dy": `${r2((rand(i, 2) * 2 - 1) * spread * 0.8)}em`,
                "--r": `${Math.round((rand(i, 3) * 2 - 1) * 70)}deg`,
                "--s": r2(0.7 + rand(i, 4) * 0.5),
              } as CSSProperties
            }
          >
            {c === " " ? "\u00a0" : c}
          </span>
        ))}
      </span>
    </Tag>
  );
}
