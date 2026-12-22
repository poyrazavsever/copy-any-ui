import { Children, type ReactNode } from "react";

/**
 * A row of tall panels where the one under the pointer, or holding focus, widens and the
 * others narrow to make room, like an accordion lying on its side. Good for a few projects
 * or categories with strong pictures. On a narrow screen or a touch screen the panels stack
 * and all show. Works in server components.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-expand-row { display: flex; gap: var(--expand-gap, 0.5rem); height: var(--expand-height, 22rem); }
.drape-expand-row > * {
  flex: 1 1 0; min-width: 0; position: relative; overflow: hidden;
  transition: flex-grow calc(var(--dui-duration-slow, 400ms) * 1.2) var(--dui-ease-in-out, cubic-bezier(0.65, 0, 0.35, 1));
}
/* The words keep one fixed width in every panel, so they wrap the same in a narrow panel as
   in the open one. Otherwise a narrow panel wraps its hidden description into many lines,
   and the titles above sit at different heights. */
.drape-expand-row [data-more] { width: var(--expand-text-width, 18rem); max-width: none;
  opacity: 0; transition: opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out); }
.drape-expand-row [data-title] { white-space: nowrap; }
@media (hover: hover) and (min-width: 40rem) {
  .drape-expand-row > :is(:hover, :focus-within) { flex-grow: var(--expand-grow, 4); }
  .drape-expand-row > :is(:hover, :focus-within) [data-more] { opacity: 1; transition-delay: calc(var(--dui-duration-slow, 400ms) * 0.5); }
  /* Nothing hovered: the first panel is open, so the row never looks empty. */
  .drape-expand-row:not(:has(> :is(:hover, :focus-within))) > :first-child { flex-grow: var(--expand-grow, 4); }
  .drape-expand-row:not(:has(> :is(:hover, :focus-within))) > :first-child [data-more] { opacity: 1; }
}
@media (hover: none), (max-width: 39.99rem) {
  .drape-expand-row { flex-direction: column; height: auto; }
  .drape-expand-row > * { min-height: 10rem; }
  .drape-expand-row [data-more] { opacity: 1; width: auto; }
}
@media (prefers-reduced-motion: reduce) {
  .drape-expand-row > *, .drape-expand-row [data-more] { transition: none; }
}
}
`;

interface ExpandRowProps {
  /** The panels. Mark the title with data-title and anything that should only show on the open panel with data-more. */
  children: ReactNode;
  className?: string;
}

export function ExpandRow({ children, className = "" }: ExpandRowProps) {
  return (
    <div className={`drape-expand-row ${className}`}>
      <style href="drapeui-expand-row" precedence="drapeui">
        {css}
      </style>
      {Children.toArray(children)}
    </div>
  );
}
