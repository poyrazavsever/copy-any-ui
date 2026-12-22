import type { CSSProperties, ElementType, ReactNode } from "react";

/**
 * A headline whose lines rise into view from behind an invisible edge, one after another,
 * the way editorial sites and film titles do it. Each line is its own mask: the text
 * slides up from just below the line's box, which clips it. Pure CSS, so it plays with
 * the first paint; with reduced motion the headline is simply there.
 *
 * Pass the lines yourself: a line break chosen by the browser can't be masked, and you
 * know where the phrase should break.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
/* Room above for Ğ, İ and Ö and below for the tail of Ç, without changing the layout. */
.drape-enter-lines > span { display: block; clip-path: inset(-0.16em -0.1em -0.26em); }
.drape-enter-lines > span > span {
  display: block;
  animation: drape-enter-line calc(var(--dui-duration-slow, 320ms) * 2.4)
    var(--dui-ease-out, cubic-bezier(0.16, 1, 0.3, 1)) both;
  animation-delay: calc(var(--lines-delay, 0ms) + var(--i) * var(--dui-stagger, 40ms) * 3);
}
@keyframes drape-enter-line {
  from { transform: translateY(calc(100% + 0.5em)); }
}
@media (prefers-reduced-motion: reduce) {
  .drape-enter-lines > span > span { animation: none; }
}
}
`;

interface EnterLinesProps {
  /** Each line, as text or inline markup (an <em>, a <span>). */
  lines: ReactNode[];
  as?: ElementType;
  className?: string;
  /** Wait before the first line, e.g. to follow another entrance. */
  delay?: string;
}

export function EnterLines({ lines, as: Tag = "h1", className = "", delay }: EnterLinesProps) {
  return (
    <Tag
      className={`drape-enter-lines ${className}`}
      style={(delay ? { "--lines-delay": delay } : {}) as CSSProperties}
    >
      <style href="drapeui-enter-lines" precedence="drapeui">
        {css}
      </style>
      {lines.map((line, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: the lines are fixed and never reorder
        <span key={i}>
          <span style={{ "--i": i } as CSSProperties}>{line}</span>{" "}
        </span>
      ))}
    </Tag>
  );
}
