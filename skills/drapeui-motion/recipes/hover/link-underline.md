---
name: link-underline
title: Link underline
category: hover
summary: A text link whose underline draws in on hover and focus: from the left, from the centre, or as a highlighter stroke.
---

# Link underline

A text link whose underline draws in when the pointer rests on it or the keyboard reaches it, and leaves the other way. Three looks: a line from the left, a line from the centre, or a soft highlighter stroke behind the words.

## Use it for

- Links inside running text, footers and article pages.
- Not for links people must find without hovering: on touch screens the line is always shown, so they still look like links.

## Build it

No JavaScript. The line is a background gradient whose width grows from 0 to 100%, so it wraps across lines (`box-decoration-break: clone`) and never moves the text. Hover only applies inside `@media (hover: hover)`, so a tap on a phone doesn't leave it stuck; there the line is simply always shown. `:focus-visible` gets the same line, plus an outline.

<!-- source: components/motion/link-underline.tsx -->
```tsx
import type { AnchorHTMLAttributes, ReactNode } from "react";

/**
 * A text link whose underline draws in on hover and keyboard focus: from the left (and
 * out to the right as the pointer leaves), from the centre, or as a highlighter stroke
 * behind the words. Drawn with background gradients, so it wraps across lines and never
 * moves the text. Hover effects only apply on devices that can hover; on touch screens
 * the line is simply there, so a link still looks like a link.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-link-underline {
  text-decoration: none;
  background-repeat: no-repeat;
  background-image: linear-gradient(currentColor, currentColor);
  background-size: 0% var(--underline-thickness, 0.08em);
  background-position: 100% 100%;
  transition: background-size var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out);
  box-decoration-break: clone;
  -webkit-box-decoration-break: clone;
}
.drape-link-underline[data-style="center"] { background-position: 50% 100%; }
.drape-link-underline[data-style="marker"] {
  background-image: linear-gradient(var(--underline-marker, color-mix(in oklab, var(--primary) 25%, transparent)), var(--underline-marker, color-mix(in oklab, var(--primary) 25%, transparent)));
  background-size: 0% 40%;
  background-position: 0% 88%;
}
.drape-link-underline:focus-visible { outline: 2px solid var(--ring, currentColor); outline-offset: 3px; }
@media (hover: hover) {
  .drape-link-underline:hover { background-position: 0% 100%; }
  .drape-link-underline[data-style="center"]:hover { background-position: 50% 100%; }
  .drape-link-underline[data-style="marker"]:hover { background-position: 0% 88%; }
  .drape-link-underline:hover { background-size: 100% var(--underline-thickness, 0.08em); }
  .drape-link-underline[data-style="marker"]:hover { background-size: 100% 40%; }
}
.drape-link-underline:focus-visible { background-position: 0% 100%; background-size: 100% var(--underline-thickness, 0.08em); }
.drape-link-underline[data-style="center"]:focus-visible { background-position: 50% 100%; }
.drape-link-underline[data-style="marker"]:focus-visible { background-position: 0% 88%; background-size: 100% 40%; }
/* No hover on this device: show the line all the time. */
@media (hover: none) {
  .drape-link-underline { background-size: 100% var(--underline-thickness, 0.08em); }
  .drape-link-underline[data-style="marker"] { background-size: 100% 40%; }
}
@media (prefers-reduced-motion: reduce) {
  .drape-link-underline { transition: none; }
}
}
`;

interface LinkUnderlineProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  children: ReactNode;
  /** "left" draws in from the left and out to the right, "center" grows from the middle, "marker" is a highlighter stroke. */
  variant?: "left" | "center" | "marker";
}

export function LinkUnderline({
  children,
  variant = "left",
  className = "",
  ...props
}: LinkUnderlineProps) {
  return (
    <a data-style={variant} className={`drape-link-underline ${className}`} {...props}>
      <style href="drapeui-link-underline" precedence="drapeui">
        {css}
      </style>
      {children}
    </a>
  );
}
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| Speed | `--dui-duration-base` (≈200ms) | ≈180ms | ≈220ms |
| Thickness | `--underline-thickness`, default 0.08em | same | same |

- `--underline-marker` sets the highlighter colour; keep it light enough that the text stays readable on it.

## Accessibility

- Keyboard focus draws the same line and keeps a visible outline.
- With reduced motion the line appears without the sweep.

Tested in Chromium, Firefox and WebKit; see the [hover guide](../../../../guides/hover.md#underline-that-draws-in).
