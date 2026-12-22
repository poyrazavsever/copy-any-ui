import { type CSSProperties, Fragment } from "react";

/**
 * A label whose letters roll up on hover and keyboard focus, each one a moment after the
 * last, and a fresh copy rolls in from below. The text never changes width, so nothing
 * around it moves. Pure CSS; only on devices that can hover.
 *
 * Put it inside the link or button that receives hover and focus.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-text-roll { display: inline-flex; overflow: clip; line-height: var(--roll-line, 1.25); height: calc(var(--roll-line, 1.25) * 1em); }
.drape-text-roll > span[aria-hidden] { display: inline-flex; flex-direction: column; }
.drape-text-roll > span[aria-hidden] > span {
  transition: transform var(--dui-duration-slow, 320ms) var(--dui-ease-out, ease-out);
  transition-delay: calc(var(--i) * var(--dui-stagger, 40ms) * 0.5);
  white-space: pre;
}
@media (hover: hover) {
  :hover > .drape-text-roll > span[aria-hidden] > span { transform: translateY(-100%); }
}
:focus-visible > .drape-text-roll > span[aria-hidden] > span { transform: translateY(-100%); }
@media (prefers-reduced-motion: reduce) {
  .drape-text-roll > span[aria-hidden] > span { transition: none; }
}
}
`;

export function TextRoll({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className={`drape-text-roll ${className}`}>
      <style href="drapeui-text-roll" precedence="drapeui">
        {css}
      </style>
      <span className="sr-only">{text}</span>
      {Array.from(text).map((ch, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: fixed text, position is identity
        <Fragment key={i}>
          <span aria-hidden style={{ "--i": i } as CSSProperties}>
            <span>{ch}</span>
            <span>{ch}</span>
          </span>
        </Fragment>
      ))}
    </span>
  );
}
