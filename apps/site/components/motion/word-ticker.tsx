"use client";

import { type CSSProperties, useEffect, useState } from "react";

/**
 * A tape of words that ticks up one place at a time, like a reel in a slot: the current
 * word sits in the middle at full strength, the one before and the one after show faintly
 * above and below, and the edges fade out under a mask. The tape loops without a seam.
 * It holds while the pointer rests on it. The column is as wide as the longest word, so
 * the sentence beside it never moves. Screen readers get the whole list once. With
 * reduced motion the words change in place, without sliding.
 */
const css = `
.drape-ticker { --lh: 1.2em; position: relative; display: inline-block; height: calc(var(--lh) * 3); overflow: hidden;
  -webkit-mask-image: linear-gradient(to bottom, transparent, #000 38%, #000 62%, transparent);
  mask-image: linear-gradient(to bottom, transparent, #000 38%, #000 62%, transparent); }
.drape-ticker__tape { display: grid; line-height: var(--lh); transform: translateY(calc(var(--p) * var(--lh) * -1));
  transition: transform var(--dui-duration-slow, 320ms) var(--dui-ease-spring, cubic-bezier(0.34, 1.4, 0.64, 1)); }
.drape-ticker__tape[data-snap] { transition: none; }
.drape-ticker__tape > span { white-space: nowrap; height: var(--lh); }
@media (prefers-reduced-motion: reduce) { .drape-ticker__tape { transition: none; } }
`;

interface WordTickerProps {
  words: string[];
  /** Milliseconds each word holds. */
  interval?: number;
  className?: string;
}

export function WordTicker({ words, interval = 1800, className = "" }: WordTickerProps) {
  const n = words.length;
  // The tape: the last word, all the words, then the first two again, so it can loop.
  const tape = [words[n - 1], ...words, words[0], words[1 % n]];
  const [p, setP] = useState(0);
  const [snap, setSnap] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      setSnap(false);
      setP((v) => v + 1);
    }, interval);
    return () => clearInterval(id);
  }, [interval, paused]);

  // At the copy of the first word, jump back to the real one without a transition.
  useEffect(() => {
    if (p < n) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = setTimeout(
      () => {
        setSnap(true);
        setP(0);
      },
      still ? 0 : 420,
    );
    return () => clearTimeout(id);
  }, [p, n]);

  return (
    <span
      className={`drape-ticker ${className}`}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
    >
      <style href="drapeui-word-ticker" precedence="drapeui">
        {css}
      </style>
      <span className="sr-only">{words.join(", ")}</span>
      <span
        aria-hidden
        className="drape-ticker__tape"
        data-snap={snap ? "" : undefined}
        style={{ "--p": p } as CSSProperties}
      >
        {tape.map((w, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: the tape repeats words on purpose
          <span key={i} data-current={i === p + 1 ? "" : undefined}>
            {w}
          </span>
        ))}
      </span>
    </span>
  );
}
