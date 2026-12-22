---
name: nav-pill
title: Nav pill
category: hover
summary: A soft pill that glides to whichever link is under the pointer or has keyboard focus.
---

# Nav pill

A row of links where a soft pill glides to whichever one is under the pointer or has keyboard focus, and fades when the pointer leaves the row. The kind of navigation that feels alive without moving any text.

## Use it for

- Top navigation, tabs and segmented filters with up to about seven items.
- Not for long, wrapping lists.

## Build it

A small script measures the link under the pointer and moves one pill there with `transform` and `width`; the links never shift. Coming in from outside the row, the pill appears in place instead of sliding across from wherever it last was. It only follows a mouse (`pointerType`), and follows `:focus-visible` for the keyboard. Before the script runs, or without it, the links are plain links.

<!-- source: components/motion/nav-pill.tsx -->
```tsx
"use client";

import { type ReactNode, useEffect, useRef } from "react";

/**
 * A row of links where a soft pill glides to whichever one is under the pointer or has
 * keyboard focus, and fades out when the pointer leaves the row. One element moves (with
 * `transform`), so the links themselves never shift. Measures the links on demand; on
 * touch screens, or before the script runs, the links work as plain links.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-nav-pill { position: relative; display: flex; }
.drape-nav-pill__pill {
  position: absolute; left: 0; top: 0; z-index: 0; pointer-events: none;
  border-radius: 999px;
  background: var(--nav-pill-color, var(--muted));
  opacity: 0;
  transition:
    transform var(--dui-duration-slow, 320ms) var(--dui-ease-spring, var(--dui-ease-out, ease-out)),
    width var(--dui-duration-slow, 320ms) var(--dui-ease-spring, var(--dui-ease-out, ease-out)),
    opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out);
}
.drape-nav-pill__pill[data-snap] { transition: opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out); }
.drape-nav-pill[data-active] .drape-nav-pill__pill { opacity: 1; }
.drape-nav-pill > :not(.drape-nav-pill__pill) { position: relative; z-index: 1; }
@media (prefers-reduced-motion: reduce) {
  .drape-nav-pill__pill { transition: opacity var(--dui-duration-base, 200ms); }
}
}
`;

export function NavPill({ children, className = "" }: { children: ReactNode; className?: string }) {
  const row = useRef<HTMLElement>(null);
  const pill = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const nav = row.current;
    const p = pill.current;
    if (!nav || !p) return;
    const moveTo = (target: Element | null) => {
      const item = target?.closest(".drape-nav-pill > :not(.drape-nav-pill__pill)");
      if (!item || item.parentElement !== nav) return;
      const r = (item as HTMLElement).getBoundingClientRect();
      const base = nav.getBoundingClientRect();
      // Coming in from nothing: appear in place instead of sliding from the last spot.
      if (!nav.hasAttribute("data-active")) p.setAttribute("data-snap", "");
      p.style.width = `${r.width}px`;
      p.style.height = `${r.height}px`;
      p.style.transform = `translate(${r.left - base.left}px, ${r.top - base.top}px)`;
      nav.setAttribute("data-active", "");
      requestAnimationFrame(() => p.removeAttribute("data-snap"));
    };
    const over = (e: PointerEvent) => {
      if (e.pointerType === "mouse") moveTo(e.target as Element);
    };
    const leave = () => {
      if (!nav.contains(document.activeElement)) nav.removeAttribute("data-active");
    };
    const focus = (e: FocusEvent) => {
      if ((e.target as Element).matches(":focus-visible")) moveTo(e.target as Element);
    };
    const blur = () => requestAnimationFrame(() => !nav.matches(":hover") && leave());
    nav.addEventListener("pointerover", over);
    nav.addEventListener("pointerleave", leave);
    nav.addEventListener("focusin", focus);
    nav.addEventListener("focusout", blur);
    return () => {
      nav.removeEventListener("pointerover", over);
      nav.removeEventListener("pointerleave", leave);
      nav.removeEventListener("focusin", focus);
      nav.removeEventListener("focusout", blur);
    };
  }, []);

  return (
    <nav ref={row} className={`drape-nav-pill ${className}`}>
      <style href="drapeui-nav-pill" precedence="drapeui">
        {css}
      </style>
      <span ref={pill} aria-hidden className="drape-nav-pill__pill" />
      {children}
    </nav>
  );
}
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| Glide | `--dui-duration-slow` with `--dui-ease-spring` | same | same, overshoots |
| Colour | `--nav-pill-color`, default `--muted` | same | same |

## Accessibility

- The pill is decoration (`aria-hidden`); mark the current page with `aria-current` as usual.
- Keyboard focus moves the pill too. With reduced motion it jumps instead of gliding.

Tested in Chromium, Firefox and WebKit; see the [hover guide](../../../../guides/hover.md#pill-that-follows).
