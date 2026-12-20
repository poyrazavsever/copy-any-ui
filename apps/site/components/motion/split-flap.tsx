"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";

/**
 * A split-flap display, like an old departures board: when the text changes, every cell
 * flips through a few characters before landing on its new one, the top half falling
 * forward over the bottom. Cells start one after another from the left, so a new line
 * ripples across. Screen readers get the plain text of the target, never the flipping
 * letters. With reduced motion each cell switches to its new character at once.
 */
const css = `
.drape-flap-row { display: inline-flex; gap: 0.1em; }
.drape-flap { --fh: 1.55em; position: relative; width: 0.92em; height: var(--fh); line-height: var(--fh);
  text-align: center; font-family: var(--font-mono, ui-monospace, monospace); font-weight: 600;
  perspective: 5em; border-radius: 0.14em; flex: none; }
.drape-flap__half { position: absolute; left: 0; right: 0; height: 50%; overflow: hidden;
  background: var(--flap-bg, #202024); color: var(--flap-ink, #f4f4f5); backface-visibility: hidden; }
.drape-flap__half[data-top] { top: 0; border-radius: 0.14em 0.14em 0 0; transform-origin: 50% 100%;
  background-image: linear-gradient(to bottom, rgb(255 255 255 / 0.04), transparent); }
.drape-flap__half[data-bottom] { bottom: 0; border-radius: 0 0 0.14em 0.14em; transform-origin: 50% 0; }
.drape-flap__half > span { position: absolute; left: 0; right: 0; height: var(--fh); }
.drape-flap__half[data-top] > span { top: 0; }
.drape-flap__half[data-bottom] > span { bottom: 0; }
.drape-flap::after { content: ""; position: absolute; left: 0; right: 0; top: 50%; height: 1px; margin-top: -0.5px;
  background: rgb(0 0 0 / 0.6); z-index: 3; }
.drape-flap__half[data-flap] { z-index: 2; }
.drape-flap__half[data-flap="out"] { animation: drape-flap-out var(--flap-t, 70ms) ease-in both; }
.drape-flap__half[data-flap="in"] { animation: drape-flap-in var(--flap-t, 70ms) ease-out var(--flap-t, 70ms) both; }
@keyframes drape-flap-out { from { transform: rotateX(0deg); } to { transform: rotateX(-90deg); filter: brightness(1.4); } }
@keyframes drape-flap-in { from { transform: rotateX(90deg); filter: brightness(0.6); } to { transform: rotateX(0deg); } }
@media (prefers-reduced-motion: reduce) { .drape-flap__half[data-flap] { animation: none; display: none; } }
`;

/** The order the drum turns through. Anything else is shown as a space. */
const DRUM = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:.-/";
const FLAP_MS = 70;

function FlapCell({ char, delay }: { char: string; delay: number }) {
  const target = DRUM.includes(char) ? char : " ";
  const [s, setS] = useState({ cur: target, prev: target, step: 0 });
  const moving = useRef(false);

  useEffect(() => {
    if (s.cur === target) {
      moving.current = false;
      return;
    }
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) {
      setS((v) => ({ cur: target, prev: target, step: v.step + 1 }));
      return;
    }
    const wait = moving.current ? FLAP_MS * 2 : delay;
    moving.current = true;
    const id = setTimeout(() => {
      setS((v) => {
        const from = DRUM.indexOf(v.cur);
        const dist = (DRUM.indexOf(target) - from + DRUM.length) % DRUM.length;
        // Long trips skip ahead, so no cell spins for more than about eight flips.
        const hop = dist > 8 ? Math.ceil(dist / 8) : 1;
        return { cur: DRUM[(from + hop) % DRUM.length], prev: v.cur, step: v.step + 1 };
      });
    }, wait);
    return () => clearTimeout(id);
  }, [s, target, delay]);

  const face = (c: string) => <span>{c === " " ? "\u00a0" : c}</span>;
  return (
    <span aria-hidden className="drape-flap">
      <span className="drape-flap__half" data-top="">
        {face(s.cur)}
      </span>
      <span className="drape-flap__half" data-bottom="">
        {face(s.prev)}
      </span>
      {s.step > 0 && s.prev !== s.cur && (
        <>
          <span key={`o${s.step}`} className="drape-flap__half" data-top="" data-flap="out">
            {face(s.prev)}
          </span>
          <span key={`i${s.step}`} className="drape-flap__half" data-bottom="" data-flap="in">
            {face(s.cur)}
          </span>
        </>
      )}
    </span>
  );
}

interface SplitFlapProps {
  text: string;
  /** Number of cells. Shorter text is padded with blanks; longer is cut. */
  width: number;
  /** Milliseconds before the first cell starts, so rows can ripple one after another. */
  delay?: number;
  /** Colour of the characters. */
  ink?: string;
  className?: string;
}

export function SplitFlap({ text, width, delay = 0, ink, className = "" }: SplitFlapProps) {
  const chars = text.toUpperCase().padEnd(width, " ").slice(0, width);
  return (
    <span
      className={`drape-flap-row ${className}`}
      style={{ "--flap-t": `${FLAP_MS}ms`, ...(ink ? { "--flap-ink": ink } : {}) } as CSSProperties}
    >
      <style href="drapeui-split-flap" precedence="drapeui">
        {css}
      </style>
      <span className="sr-only">{text}</span>
      {Array.from(chars).map((c, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: a cell's place on the board is its identity
        <FlapCell key={i} char={c} delay={delay + i * 45} />
      ))}
    </span>
  );
}
