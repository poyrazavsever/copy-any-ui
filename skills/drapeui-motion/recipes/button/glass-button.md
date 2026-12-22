---
name: glass-button
title: Glass button
category: button
summary: A glass button for pictures and colourful backgrounds: the backdrop blurs and brightens through it.
---

# Glass button

A glass button for buttons that sit on a picture or a colourful background: the background blurs and brightens through it, a thin light edge catches the top, and pressing moves the light to the bottom edge.

## Use it for

- Buttons over a hero picture, a video or a gradient.
- Not on a plain white page, where there's nothing to see through.

## Build it

`backdrop-filter: blur() saturate()` over a soft white gradient, with an inset highlight on top and a faint shadow below. Pressing scales it slightly and flips the highlight. Browsers without `backdrop-filter` get a frosted solid instead, so the label stays readable.

<!-- source: components/motion/glass-button.tsx -->
```tsx
import type { ButtonHTMLAttributes } from "react";

/**
 * A glass button for buttons that sit on a picture or a colourful background: the
 * background blurs and brightens through it, a thin light edge catches the top, and a
 * soft highlight follows a press. Works on any backdrop, light or dark. Pure CSS; browsers
 * without `backdrop-filter` get a frosted solid instead.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-glass {
  position: relative; isolation: isolate; display: inline-flex; align-items: center; justify-content: center; gap: 0.5em;
  padding: 0.7em 1.4em; border-radius: 9999px; border: 0; cursor: pointer;
  font-weight: 600; font-size: 0.9rem; color: var(--glass-text, #fff); text-shadow: 0 1px 2px rgb(0 0 0 / 0.25);
  background: linear-gradient(180deg, rgb(255 255 255 / 0.32), rgb(255 255 255 / 0.12));
  -webkit-backdrop-filter: blur(14px) saturate(1.6) brightness(1.08);
  backdrop-filter: blur(14px) saturate(1.6) brightness(1.08);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.7), inset 0 -1px 0 rgb(255 255 255 / 0.15), inset 0 0 0 1px rgb(255 255 255 / 0.22), 0 6px 20px -6px rgb(0 0 0 / 0.35);
  transition: transform var(--dui-duration-base, 200ms) var(--dui-ease-spring, var(--dui-ease-out, ease-out)), background var(--dui-duration-base, 200ms);
}
.drape-glass::after { content: ""; position: absolute; inset: 0; border-radius: inherit; z-index: -1; pointer-events: none;
  background: radial-gradient(120% 90% at 50% 0%, rgb(255 255 255 / 0.35), transparent 55%); opacity: 0.8; transition: opacity var(--dui-duration-base, 200ms); }
@media (hover: hover) { .drape-glass:hover { background: linear-gradient(180deg, rgb(255 255 255 / 0.4), rgb(255 255 255 / 0.16)); } }
.drape-glass:active { transform: scale(0.96); transition-duration: 70ms; }
.drape-glass:active::after { opacity: 1; background: radial-gradient(120% 120% at 50% 100%, rgb(255 255 255 / 0.35), transparent 60%); }
.drape-glass:focus-visible { outline: 2px solid rgb(255 255 255 / 0.9); outline-offset: 3px; }
@supports not (backdrop-filter: blur(1px)) { .drape-glass { background: rgb(255 255 255 / 0.7); color: #111; text-shadow: none; } }
@media (prefers-reduced-motion: reduce) { .drape-glass { transition: none; } .drape-glass:active { transform: none; } }
}
`;

export function GlassButton({
  className = "",
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <>
      <style href="drapeui-glass-button" precedence="drapeui">
        {css}
      </style>
      <button type={type} className={`drape-glass ${className}`} {...props} />
    </>
  );
}
```

```tsx
<GlassButton onClick={select}>Select</GlassButton>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| Press | scale 0.98 | 0.97 | 0.96, spring |

- Check the label's contrast against the busiest part of the picture behind it; `--glass-text` changes its colour.

## Accessibility

- A focus ring shows on keyboard focus.
- With reduced motion it doesn't scale.
