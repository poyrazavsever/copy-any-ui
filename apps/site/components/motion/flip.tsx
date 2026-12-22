"use client";

import { type CSSProperties, type ReactNode, useState } from "react";

/**
 * A fixed-size card that turns over on click, Enter or Space to show its back. It is a
 * toggle button, so screen readers hear the face that is showing and whether it is pressed.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-flip-inner {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  transition: transform var(--dui-duration-slow, 420ms)
    var(--dui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1));
}
.drape-flip[aria-pressed="true"] .drape-flip-inner {
  transform: var(--flip-turn);
}
.drape-flip-face {
  position: absolute;
  inset: 0;
  display: block;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}
.drape-flip-back {
  transform: var(--flip-turn);
}
/* Reduced motion: no turning, the faces cross-fade instead. */
@media (prefers-reduced-motion: reduce) {
  .drape-flip .drape-flip-inner,
  .drape-flip .drape-flip-back {
    transform: none;
  }
  .drape-flip-face {
    transition: opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, cubic-bezier(0.2, 0, 0, 1));
  }
  .drape-flip-back,
  .drape-flip[aria-pressed="true"] .drape-flip-front {
    opacity: 0;
  }
  .drape-flip[aria-pressed="true"] .drape-flip-back {
    opacity: 1;
  }
}
}
`;

interface FlipProps {
  /** What shows first. Text and images only: no links or buttons inside. */
  front: ReactNode;
  /** What shows after the flip. Same rule as `front`. */
  back: ReactNode;
  /** Size and shape of the card. It must have a fixed width and height. */
  className?: string;
  /** Turn around the vertical (y) or horizontal (x) axis. */
  axis?: "x" | "y";
  /** Distance to the viewer in px. Smaller is more dramatic. */
  perspective?: number;
}

export function Flip({
  front,
  back,
  className = "h-48 w-72 rounded-xl",
  axis = "y",
  perspective = 1000,
}: FlipProps) {
  const [flipped, setFlipped] = useState(false);
  const style = {
    perspective,
    "--flip-turn": axis === "y" ? "rotateY(180deg)" : "rotateX(180deg)",
  } as CSSProperties;

  return (
    <button
      type="button"
      aria-pressed={flipped}
      onClick={() => setFlipped(!flipped)}
      className={`drape-flip block cursor-pointer text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${className}`}
      style={style}
    >
      <style href="drapeui-flip" precedence="drapeui">
        {css}
      </style>
      <span className="drape-flip-inner rounded-[inherit]">
        {/* Only the face that shows is read out. */}
        <span aria-hidden={flipped} className="drape-flip-face drape-flip-front rounded-[inherit]">
          {front}
        </span>
        <span aria-hidden={!flipped} className="drape-flip-face drape-flip-back rounded-[inherit]">
          {back}
        </span>
      </span>
    </button>
  );
}
