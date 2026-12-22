---
name: read-more
title: Read more
category: text
summary: Long text shown as its first lines with a fade, opening smoothly to full height with Read more.
---

# Read more

Long text shows its first few lines, fading out at the bottom, with a "Read more" button that opens it smoothly to its full height, and "Show less" to close.

## Use it for

- Reviews, bios, descriptions: text most people skim but some want whole.
- Not for text people need to act on; don't hide terms behind it.

## Build it

The box's height is set from the content: its first few lines when closed, its full `scrollHeight` when open, and a CSS transition animates between them. The whole text is in the page all the time, so search, find-in-page and screen readers get all of it. The button has `aria-expanded` and `aria-controls`. The opening finishes in under half a second, inside the window browsers treat as caused by the click, so it isn't counted as a layout shift.

<!-- source: components/motion/read-more.tsx -->
```tsx
"use client";

import { type ReactNode, useId, useLayoutEffect, useRef, useState } from "react";

/**
 * Long text shown as its first few lines, fading out at the bottom, with a "Read more"
 * button that opens it smoothly to its full height and back. The whole text is in the page
 * the entire time, so search and screen readers find all of it; only the box's height
 * moves. The button says whether it's open.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-more-body { overflow: clip; transition: height calc(var(--dui-duration-slow, 320ms) * 1.2) var(--dui-ease-in-out, ease-in-out); }
.drape-more[data-closed] .drape-more-body {
  -webkit-mask: linear-gradient(#000 calc(100% - 2lh), transparent); mask: linear-gradient(#000 calc(100% - 2lh), transparent); }
.drape-more-toggle { margin-top: 0.5rem; font-weight: 600; font-size: 0.875rem; color: var(--primary); text-underline-offset: 4px; }
.drape-more-toggle:hover { text-decoration: underline; }
@media (prefers-reduced-motion: reduce) { .drape-more-body { transition: none; } }
}
`;

export function ReadMore({
  children,
  lines = 3,
  className = "",
}: {
  children: ReactNode;
  /** How many lines show while it's closed. */
  lines?: number;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  const id = useId();

  // Set the height from the content: its first `lines` lines when closed, all of it when open.
  useLayoutEffect(() => {
    const el = body.current;
    if (!el) return;
    const lh = Number.parseFloat(getComputedStyle(el).lineHeight) || 24;
    el.style.height = `${open ? el.scrollHeight : Math.min(el.scrollHeight, lh * lines)}px`;
  }, [open, lines]);

  return (
    <div className={`drape-more ${className}`} data-closed={open ? undefined : ""}>
      <style href="drapeui-read-more" precedence="drapeui">
        {css}
      </style>
      <div ref={body} id={id} className="drape-more-body">
        {children}
      </div>
      <button
        type="button"
        className="drape-more-toggle"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
      >
        {open ? "Show less" : "Read more"}
      </button>
    </div>
  );
}
```

```tsx
<ReadMore lines={3}>
  <p>{review}</p>
</ReadMore>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| Open | `--dui-duration-slow` × 1.2 | same | same |

## Accessibility

- `aria-expanded` on the button; all the text stays readable to screen readers.
- With reduced motion it opens at once.
