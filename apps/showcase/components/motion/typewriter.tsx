"use client";

import { useEffect, useState } from "react";

/**
 * Types text out character by character behind a blinking caret. With several lines it
 * types one, deletes it and types the next. The longest line reserves the space up front.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
@keyframes drape-typewriter-blink {
  50% { opacity: 0; }
}
.drape-typewriter-caret {
  display: inline-block;
  width: var(--caret-width, 0.08em);
  height: 1.1em;
  margin-inline-start: 0.06em;
  vertical-align: -0.15em;
  background: currentColor;
  animation: drape-typewriter-blink 1.06s steps(1) infinite;
}
.drape-typewriter[data-busy] .drape-typewriter-caret {
  animation: none;
}
@media (prefers-reduced-motion: reduce) {
  .drape-typewriter-caret { display: none; }
}
}
`;

interface TypewriterProps {
  /** One line, or several to cycle through. */
  lines: string[];
  /** Keep cycling through the lines. Otherwise stop on the last one. */
  loop?: boolean;
  /** Average ms per typed character. Each one varies a little, like a person typing. */
  speed?: number;
  /** Ms per deleted character. */
  deleteSpeed?: number;
  /** How long a finished line stays before it's deleted, in ms. */
  pause?: number;
  /** Wait before the first character, in ms. */
  delay?: number;
  className?: string;
}

export function Typewriter({
  lines,
  loop = false,
  speed = 55,
  deleteSpeed = 28,
  pause = 1600,
  delay = 300,
  className = "",
}: TypewriterProps) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const joined = lines.join("\n");
  const longest = lines.reduce((a, b) => (b.length > a.length ? b : a), "");

  useEffect(() => {
    const all = joined.split("\n").map((line) => Array.from(line));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setText(all[loop ? 0 : all.length - 1].join(""));
      return;
    }
    let line = 0;
    let n = 0;
    let deleting = false;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const chars = all[line];
      n += deleting ? -1 : 1;
      setText(chars.slice(0, n).join(""));
      setBusy(true);
      if (!deleting && n >= chars.length) {
        setBusy(false);
        if (!loop && line === all.length - 1) return;
        deleting = true;
        timer = setTimeout(tick, pause);
      } else if (deleting && n <= 0) {
        setBusy(false);
        deleting = false;
        line = (line + 1) % all.length;
        timer = setTimeout(tick, speed * 6);
      } else {
        timer = setTimeout(tick, deleting ? deleteSpeed : speed * (0.6 + Math.random() * 0.8));
      }
    };
    timer = setTimeout(tick, delay);
    return () => clearTimeout(timer);
  }, [joined, loop, speed, deleteSpeed, pause, delay]);

  return (
    <span className={`inline-grid ${className}`}>
      <style href="drapeui-typewriter" precedence="drapeui">
        {css}
      </style>
      <span className="sr-only">{loop ? lines.join(", ") : lines[lines.length - 1]}</span>
      {/* The longest line, invisible, holds the space so the layout doesn't grow as it types. */}
      <span aria-hidden className="invisible [grid-area:1/1]">
        {longest}
        <span className="drape-typewriter-caret" />
      </span>
      <span
        aria-hidden
        className="drape-typewriter text-start [grid-area:1/1]"
        data-busy={busy ? "" : undefined}
      >
        {text}
        <span className="drape-typewriter-caret" />
      </span>
    </span>
  );
}
