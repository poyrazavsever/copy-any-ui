import type { ComponentProps } from "react";

/**
 * A big outlined word, the kind agency sites use for footer and menu links, that fills
 * with solid colour from the left when the pointer rests on it or it gets keyboard focus,
 * and runs back when the pointer leaves. On touch screens it's simply solid. The fill is a copy of the word revealed with
 * `clip-path`, so the text never moves. Pure CSS.
 */
// The outline is built from two layers rather than one stroke: a variable font draws a, p and u
// from overlapping shapes, and -webkit-text-stroke would trace the seams inside them. Here the
// word is drawn thick in the outline colour, then again on top in the background colour, so only
// the outer edge shows. The fill's clip reaches past the box, so descenders fill too.
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-outline { position: relative; display: inline-block; text-decoration: none;
  color: var(--outline-color, var(--foreground));
  -webkit-text-stroke: calc(var(--outline-width, 1.5px) * 2) var(--outline-color, var(--foreground)); }
.drape-outline::before, .drape-outline::after { content: attr(data-text); position: absolute; inset: 0;
  -webkit-text-stroke: 0; pointer-events: none; }
.drape-outline::before { color: var(--outline-bg, var(--background)); }
.drape-outline::after { color: var(--outline-fill, var(--primary)); clip-path: inset(-0.4em 100% -0.4em -0.1em);
  transition: clip-path calc(var(--dui-duration-slow, 320ms) * 1.4) var(--dui-ease-in-out, ease-in-out); }
@media (hover: hover) { .drape-outline:hover::after { clip-path: inset(-0.4em -0.1em); } }
.drape-outline:focus-visible::after { clip-path: inset(-0.4em -0.1em); }
.drape-outline:focus-visible { outline: 2px solid var(--ring); outline-offset: 6px; border-radius: 4px; }
@media (hover: none) { .drape-outline { -webkit-text-stroke: 0; color: var(--foreground); }
  .drape-outline::before, .drape-outline::after { display: none; } }
@media (prefers-reduced-motion: reduce) { .drape-outline::after { transition: clip-path 1ms; } }
}
`;

export function OutlineFill({ children, ...props }: ComponentProps<"a"> & { children: string }) {
  return (
    <a {...props} data-text={children} className={`drape-outline ${props.className ?? ""}`}>
      <style href="drapeui-outline-fill" precedence="drapeui">
        {css}
      </style>
      {children}
    </a>
  );
}
