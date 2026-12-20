import type { CSSProperties } from "react";

/**
 * A statement set line by line on highlighter blocks: a solid block wipes in from the left
 * behind each line, one line after another, and the words settle onto it just behind the
 * wipe. Each line is its own block-level span, so the line breaks are yours, not the
 * browser's. Change `run` to play it again. Pure CSS; with reduced motion the blocks are
 * simply there.
 */
const css = `
.drape-hl { display: grid; justify-items: start; gap: 0.08em; }
.drape-hl > span { position: relative; isolation: isolate; display: block; width: fit-content;
  padding: 0.02em 0.22em 0.06em; margin-left: var(--off, 0); color: var(--hl-ink, #0b0b0c); }
.drape-hl > span::before { content: ""; position: absolute; inset: 0; z-index: -1; background: var(--hl-color, oklch(0.9 0.17 130));
  border-radius: 0.06em; transform-origin: 0 50%;
  animation: drape-hl-wipe calc(var(--dui-duration-slow, 320ms) * 1.8) var(--dui-ease-out, cubic-bezier(0.22, 1, 0.36, 1)) both;
  animation-delay: calc(var(--i) * var(--dui-stagger, 40ms) * 4.5); }
.drape-hl > span > span { display: inline-block;
  animation: drape-hl-ink var(--dui-duration-slow, 320ms) var(--dui-ease-out, ease-out) both;
  animation-delay: calc(var(--i) * var(--dui-stagger, 40ms) * 4.5 + var(--dui-duration-slow, 320ms) * 0.7); }
@keyframes drape-hl-wipe { from { transform: scaleX(0); } }
@keyframes drape-hl-ink { from { opacity: 0; transform: translateX(-0.25em); } }
@media (prefers-reduced-motion: reduce) {
  .drape-hl > span::before, .drape-hl > span > span { animation: none; }
}
`;

interface HighlightLinesProps {
  lines: string[];
  /** Indent of each line in em, for a staggered, cut-out look. */
  offsets?: number[];
  /** Block colour. */
  color?: string;
  /** Text colour on the blocks. Pick one that reads on `color`. */
  ink?: string;
  /** Change it to play again. */
  run?: number;
  className?: string;
}

export function HighlightLines({
  lines,
  offsets = [],
  color,
  ink,
  run = 0,
  className = "",
}: HighlightLinesProps) {
  return (
    <span
      key={run}
      className={`drape-hl ${className}`}
      style={
        {
          ...(color ? { "--hl-color": color } : {}),
          ...(ink ? { "--hl-ink": ink } : {}),
        } as CSSProperties
      }
    >
      <style href="drapeui-highlight-lines" precedence="drapeui">
        {css}
      </style>
      {lines.map((line, i) => (
        <span key={line} style={{ "--i": i, "--off": `${offsets[i] ?? 0}em` } as CSSProperties}>
          <span>{line}</span>{" "}
        </span>
      ))}
    </span>
  );
}
