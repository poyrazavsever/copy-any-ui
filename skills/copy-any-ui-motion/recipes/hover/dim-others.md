---
name: dim-others
title: Dim others
category: hover
summary: A list or grid where hovering one item fades the others back so it stands out.
---

# Dim others

A list or grid where resting on one item quietly fades the others back, so the one under the pointer stands out. Keyboard focus does the same.

## Use it for

- Feature grids, logo walls, project lists: groups of equal items.
- Not for forms or anything people compare side by side; dimming the others makes that harder.

## Build it

No JavaScript. `:has(> :hover)` on the container dims every child that isn't hovered, inside `@media (hover: hover)`. Focus uses the same rule with `:focus-visible`. Browsers without `:has()` simply don't dim.

<!-- source: components/motion/dim-others.tsx -->
```tsx
import type { ElementType, ReactNode } from "react";

/**
 * A list or grid where hovering one item quietly fades the others back, so the one under
 * the pointer stands out. Keyboard focus does the same. Pure CSS with `:has()`; only on
 * devices that can hover. Browsers without `:has()` simply don't dim.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.cui-dim-others > * {
  transition: opacity var(--cui-duration-base, 200ms) var(--cui-ease-out, ease-out),
    filter var(--cui-duration-base, 200ms) var(--cui-ease-out, ease-out);
}
@media (hover: hover) {
  .cui-dim-others:has(> :hover) > :not(:hover) { opacity: var(--dim, 0.45); filter: saturate(0.6); }
}
.cui-dim-others:has(> :focus-visible, > * :focus-visible) > :not(:focus-visible):not(:has(:focus-visible)) {
  opacity: var(--dim, 0.45); filter: saturate(0.6);
}
@media (prefers-reduced-motion: reduce) {
  .cui-dim-others > * { transition: none; }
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
    <Tag className={`cui-dim-others ${className}`}>
      <style href="copy-any-ui-dim-others" precedence="copy-any-ui">
        {css}
      </style>
      {children}
    </Tag>
  );
}
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| Dim | `--dim`, 0.55 | 0.45 | 0.4 |
| Speed | `--cui-duration-base` | same | same |

- Keep dimmed items readable: at 0.45 opacity, body text on most themes still passes a large-text contrast check, small text may not.

## Accessibility

- Nothing is hidden; dimmed items stay readable and clickable.
- With reduced motion it switches without the fade.

Tested in Chromium, Firefox and WebKit.
