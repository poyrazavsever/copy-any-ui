import type { ReactNode } from "react";

/**
 * A row (a list item, a table row, a card) whose secondary actions fade in on hover, and
 * whenever anything in the row has keyboard focus. On touch screens they're always
 * shown: there's no hover to reveal them. The actions keep their space when hidden, so
 * nothing shifts when they appear. Pure CSS.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-row-actions__actions {
  opacity: 0;
  transition: opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out);
}
@media (hover: hover) {
  .drape-row-actions:hover .drape-row-actions__actions { opacity: 1; }
}
.drape-row-actions:focus-within .drape-row-actions__actions { opacity: 1; }
@media (hover: none) {
  .drape-row-actions__actions { opacity: 1; }
}
@media (prefers-reduced-motion: reduce) {
  .drape-row-actions__actions { transition: none; }
}
}
`;

export function RowActions({
  children,
  actions,
  className = "",
}: {
  /** The row's own content. */
  children: ReactNode;
  /** The actions: real buttons or links, so keyboard users can reach them. */
  actions: ReactNode;
  className?: string;
}) {
  return (
    <div className={`drape-row-actions ${className}`}>
      <style href="drapeui-row-actions" precedence="drapeui">
        {css}
      </style>
      {children}
      <div data-reveal className="drape-row-actions__actions">
        {actions}
      </div>
    </div>
  );
}
