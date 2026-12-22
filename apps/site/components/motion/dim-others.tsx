import type { ElementType, ReactNode } from "react";

/**
 * A list or grid where hovering one item quietly fades the others back, so the one under
 * the pointer stands out. Keyboard focus does the same. Pure CSS with `:has()`; only on
 * devices that can hover. Browsers without `:has()` simply don't dim.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-dim-others > * {
  transition: opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out),
    filter var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out);
}
@media (hover: hover) {
  .drape-dim-others:has(> :hover) > :not(:hover) { opacity: var(--dim, 0.45); filter: saturate(0.6); }
}
.drape-dim-others:has(> :focus-visible, > * :focus-visible) > :not(:focus-visible):not(:has(:focus-visible)) {
  opacity: var(--dim, 0.45); filter: saturate(0.6);
}
@media (prefers-reduced-motion: reduce) {
  .drape-dim-others > * { transition: none; }
}
}
`;

export function DimOthers({
  children,
  as: Tag = "div",
  className = "",
}: {
  children: ReactNode;
  as?: ElementType;
  className?: string;
}) {
  return (
    <Tag className={`drape-dim-others ${className}`}>
      <style href="drapeui-dim-others" precedence="drapeui">
        {css}
      </style>
      {children}
    </Tag>
  );
}
