import type { ButtonHTMLAttributes } from "react";

/**
 * A chunky, game-like button with a visible bottom edge, like a real key. Pressing pushes
 * the face down onto its edge; letting go pops it back. The button keeps its full height
 * the whole time, so nothing around it moves. Pure CSS.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-push {
  --edge: var(--push-edge, 5px);
  --face: var(--push-color, var(--primary));
  position: relative; display: inline-flex; align-items: center; justify-content: center; gap: 0.5em;
  padding: 0.75em 1.5em calc(0.75em); margin-bottom: var(--edge);
  border: 0; border-radius: var(--push-radius, 0.9rem);
  font-weight: 700; letter-spacing: 0.02em; text-transform: var(--push-case, uppercase); font-size: 0.875rem;
  color: var(--push-text, var(--primary-foreground)); background: var(--face);
  box-shadow: 0 var(--edge) 0 color-mix(in oklab, var(--face) 70%, black);
  transform: translateY(0);
  transition: transform 90ms ease-out, box-shadow 90ms ease-out, filter var(--dui-duration-base, 200ms);
  cursor: pointer; user-select: none;
}
@media (hover: hover) { .drape-push:hover { filter: brightness(1.06); } }
.drape-push:active { transform: translateY(var(--edge)); box-shadow: 0 0 0 color-mix(in oklab, var(--face) 70%, black); }
.drape-push:focus-visible { outline: 2px solid var(--ring); outline-offset: 3px; }
.drape-push:disabled { --face: var(--muted); color: var(--muted-foreground); cursor: not-allowed; }
@media (prefers-reduced-motion: reduce) { .drape-push { transition: none; } }
}
`;

export function PushButton({
  className = "",
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <>
      <style href="drapeui-push-button" precedence="drapeui">
        {css}
      </style>
      <button type={type} className={`drape-push ${className}`} {...props} />
    </>
  );
}
