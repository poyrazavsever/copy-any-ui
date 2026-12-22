import type { CSSProperties, ReactNode } from "react";

/**
 * A picture whose caption slides up over its lower edge on hover, or while anything inside
 * has keyboard focus (or the link around it does). On touch screens, where nothing can hover, the caption is always
 * shown, so the words are never out of reach. Pure CSS.
 *
 * The corners are cut with clip-path, not overflow and border-radius: those clip the picture and the
 * caption one at a time, and the picture then shows as a thin dark line around the caption's rounded
 * corners. clip-path cuts the figure as one piece.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-hover-caption {
  position: relative; display: block;
  clip-path: inset(0 round var(--drape-hover-caption-radius, 0px));
}
.drape-hover-caption__text {
  position: absolute; inset: auto 0 0 0;
  transform: translateY(100%);
  opacity: 0;
  transition:
    transform var(--dui-duration-slow, 320ms) var(--dui-ease-out, ease-out),
    opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out);
}
@media (hover: hover) {
  .drape-hover-caption:hover .drape-hover-caption__text { transform: none; opacity: 1; }
}
/* Keyboard focus inside it, or on a link wrapped around it. */
.drape-hover-caption:has(:focus-visible) .drape-hover-caption__text,
:focus-visible > .drape-hover-caption .drape-hover-caption__text { transform: none; opacity: 1; }
@media (hover: none) {
  .drape-hover-caption__text { transform: none; opacity: 1; }
}
@media (prefers-reduced-motion: reduce) {
  .drape-hover-caption__text { transition: opacity var(--dui-duration-base, 200ms); transform: none; }
}
}
`;

export function HoverCaption({
  children,
  caption,
  radius = "0px",
  className = "",
}: {
  children: ReactNode;
  /** The caption. Keep it short: a title and a line. */
  caption: ReactNode;
  /** How round the corners are, as a CSS length, e.g. `var(--radius-2xl)`. */
  radius?: string;
  className?: string;
}) {
  return (
    <figure
      className={`drape-hover-caption ${className}`}
      style={{ "--drape-hover-caption-radius": radius } as CSSProperties}
    >
      <style href="drapeui-hover-caption" precedence="drapeui">
        {css}
      </style>
      {children}
      <figcaption data-reveal className="drape-hover-caption__text">
        {caption}
      </figcaption>
    </figure>
  );
}
