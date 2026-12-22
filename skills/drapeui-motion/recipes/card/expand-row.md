---
name: expand-row
title: Expand row
category: card
summary: A row of tall panels where the one under the pointer or focus widens and shows its words.
---

# Expand row

A row of four or five tall picture panels. The one under the pointer, or holding keyboard focus, widens to four times the others and shows its description; the others narrow to make room. With nothing hovered, the first panel is open.

## Use it for

- A few projects, categories or destinations with strong pictures, as a hero or a section opener.
- Not for more than about six panels, and not for content people must compare: only one panel is readable at a time.

## Build it

CSS only, so it works in server components. The panels are flex items; the open one's `flex-grow` animates from 1 to 4, and anything marked `data-more` fades in once it has room. Hang the words from a fixed line (`top: 62%`), not from the bottom: descriptions of different lengths otherwise lift their titles to different heights, and the row looks broken. The first version did that. The descriptions also keep one width (`--expand-text-width`) in every panel, so a narrow panel doesn't wrap its hidden text into a tall column. On narrow screens and touch screens the panels stack in a column, all open, since there's nothing to hover.

Widening one panel moves the others, so Chromium counts it as layout shift: 0.10 in the test, right at the edge of what counts as good. Keep it out of the top of pages where layout shift is watched, or use fixed panels that only reveal their text.

<!-- source: components/motion/expand-row.tsx -->
```tsx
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
```

```tsx
<ExpandRow>
  {projects.map((p) => (
    <a key={p.id} href={p.href} className="relative rounded-2xl">
      <img src={p.image} alt="" className="absolute inset-0 size-full object-cover" />
      <span className="absolute inset-x-0 top-[62%] p-5">
        <span data-title>{p.name}</span>
        <span data-more>{p.summary}</span>
      </span>
    </a>
  ))}
</ExpandRow>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `--expand-grow` | `2.5` | `4` | `5` |
| timing | 1.2 × `--dui-duration-slow`, `--dui-ease-in-out` | the default | `--dui-ease-spring` |

## Accessibility

- Every panel is a link with its words always in the page, so screen readers get all of them whether or not a panel is open.
- Keyboard focus opens a panel the same way as hover.
- With reduced motion the panels change width at once.
