"use client";

import { useEffect, useRef } from "react";

/**
 * Letters that ride a wave while you rest on the link or button around them: each letter
 * bobs on a sine curve a beat after its neighbour, so a ripple runs through the word, and
 * when you leave the wave calms down rather than snapping flat. Keyboard focus starts it
 * too. Put it inside the link or button. Screen readers get the plain text; with reduced
 * motion the letters stay put.
 */
const css = `
.drape-wl { display: inline-block; white-space: nowrap; }
.drape-wl > span[aria-hidden] { display: inline-block; will-change: transform; }
`;

interface WaveLettersProps {
  text: string;
  /** Height of the wave in em. */
  height?: number;
  className?: string;
}

export function WaveLetters({ text, height = 0.28, className = "" }: WaveLettersProps) {
  const root = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const host = el.closest<HTMLElement>("a, button, [tabindex]") ?? el;
    const letters = Array.from(el.querySelectorAll<HTMLElement>("span[aria-hidden]"));
    let amp = 0;
    let target = 0;
    let frame = 0;
    const tick = (now: number) => {
      amp += (target - amp) * 0.09;
      if (target === 0 && amp < 0.01) {
        for (const l of letters) l.style.transform = "";
        frame = 0;
        return;
      }
      letters.forEach((l, i) => {
        const y = -Math.sin(now * 0.0062 - i * 0.62) * amp * height;
        l.style.transform = `translateY(${y.toFixed(3)}em)`;
      });
      frame = requestAnimationFrame(tick);
    };
    const on = () => {
      target = 1;
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const off = () => {
      target = 0;
    };
    host.addEventListener("pointerenter", on);
    host.addEventListener("pointerleave", off);
    host.addEventListener("focusin", on);
    host.addEventListener("focusout", off);
    return () => {
      cancelAnimationFrame(frame);
      host.removeEventListener("pointerenter", on);
      host.removeEventListener("pointerleave", off);
      host.removeEventListener("focusin", on);
      host.removeEventListener("focusout", off);
    };
  }, [height]);

  return (
    <span ref={root} className={`drape-wl ${className}`}>
      <style href="drapeui-wave-letters" precedence="drapeui">
        {css}
      </style>
      <span className="sr-only">{text}</span>
      {Array.from(text).map((c, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: letters of a fixed string
        <span key={i} aria-hidden>
          {c === " " ? "\u00a0" : c}
        </span>
      ))}
    </span>
  );
}
