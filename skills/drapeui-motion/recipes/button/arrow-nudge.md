---
name: arrow-nudge
title: Arrow nudge
category: button
summary: A trailing arrow that slides out to the right on hover while a second arrow slides in from the left.
---

# Arrow nudge

The arrow at the end of a "Learn more" link moves when the link is hovered or focused. The arrow slides out to the right and fades, and a fresh one slides in from the left to take its place. It feels like the arrow loops through.

## Use it for

- "Learn more", "Read the docs", "See pricing" and other links or buttons that lead somewhere.
- Cards whose whole surface is a link, as the arrow in the corner.
- Not for arrows that mean something else, such as "next slide" or a direction in a form.

## Build it

It is only the icon. Put it as the last child of the project's `Button`, a link or any element. It reacts when its parent is hovered or has keyboard focus, with plain CSS. Works in server components.

<!-- source: components/motion/arrow-nudge.tsx -->
```tsx
import { ArrowRight, type LucideIcon } from "lucide-react";
import type { CSSProperties } from "react";

/**
 * A trailing arrow for "Learn more" links and buttons. When its parent is hovered or focused,
 * the arrow slides out to the right and a second one slides in from the left.
 * Put it as the last child of the button or link.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
  .drape-arrow-nudge { display: inline-grid; }
}
.drape-arrow-nudge {
  
  overflow: hidden;
  vertical-align: middle;
}
.drape-arrow-nudge > svg {
  width: 1em;
  height: 1em;
}
.drape-arrow-nudge > * {
  grid-area: 1 / 1;
  transition:
    transform var(--dui-duration-slow, 400ms) var(--dui-ease-out, cubic-bezier(0.22, 1, 0.36, 1)),
    opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, cubic-bezier(0.22, 1, 0.36, 1));
}
.drape-arrow-nudge > .drape-arrow-in {
  transform: translateX(-110%);
  opacity: 0;
}
:focus-visible > .drape-arrow-nudge > .drape-arrow-out {
  transform: translateX(110%);
  opacity: 0;
}
:focus-visible > .drape-arrow-nudge > .drape-arrow-in {
  transform: none;
  opacity: 1;
  transition-delay: var(--arrow-gap, 60ms);
}
/* Only where hover is real: on a phone a tap would leave the arrow swapped. */
@media (hover: hover) {
  :hover > .drape-arrow-nudge > .drape-arrow-out {
    transform: translateX(110%);
    opacity: 0;
  }
  :hover > .drape-arrow-nudge > .drape-arrow-in {
    transform: none;
    opacity: 1;
    transition-delay: var(--arrow-gap, 60ms);
  }
}
@media (prefers-reduced-motion: reduce) {
  .drape-arrow-nudge > * {
    transition: none;
  }
}
`;

interface ArrowNudgeProps {
  /** The icon to loop through. Any lucide icon works; arrows read best. */
  icon?: LucideIcon;
  /** Wait between the first arrow leaving and the second arriving, e.g. "60ms". */
  gap?: string;
  className?: string;
}

export function ArrowNudge({ icon: Icon = ArrowRight, gap, className = "" }: ArrowNudgeProps) {
  return (
    <span
      aria-hidden
      data-icon="inline-end"
      className={`drape-arrow-nudge ${className}`}
      style={gap ? ({ "--arrow-gap": gap } as CSSProperties) : undefined}
    >
      <style href="drapeui-arrow-nudge" precedence="drapeui">
        {css}
      </style>
      <Icon className="drape-arrow-out" />
      <Icon className="drape-arrow-in" />
    </span>
  );
}
```

```tsx
<Button variant="outline">
  Learn more <ArrowNudge />
</Button>
<a href="/docs" className="inline-flex items-center gap-1">
  Read the docs <ArrowNudge icon={ArrowUpRight} />
</a>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `gap` | `120ms` | `60ms` | `0ms` |

- **Timing:** the slide uses `--dui-duration-slow` with `--dui-ease-out`, and the fade uses `--dui-duration-base`.
- **External links:** pass `icon={ArrowUpRight}`. The loop then reads as "out of here".
- **Brutalist designs:** set `gap` to `0ms` and swap the ease for a linear curve, for a hard mechanical shift.

## Accessibility

- The arrows are `aria-hidden`, so the link text alone names the link.
- It reacts to `:focus-visible` as well as hover, so keyboard users see the same cue.
- With reduced motion the arrows swap with no movement.
