---
name: press
title: Press
category: button
summary: A button that sinks slightly the instant it's pressed, by mouse, finger or keyboard, and eases back when let go.
---

# Press

The button sinks to 96% the instant it's pressed and eases back when let go. The smallest press effect there is, and the one every button can have: it says "got it" before the click has even finished.

## Use it for

- Any button, as the default press feedback.
- Not together with another press effect (ripple, a pop) on the same button.

## Build it

No JavaScript. `:active` scales the button with `transform`. The press takes 60ms and the release uses the normal duration with the spring curve, so the feedback lands while the finger is still down, and springy designs get a small bounce back. `:active` also applies while Space is held on a focused button, so keyboard users feel it too.

<!-- source: components/motion/press.tsx -->
```tsx
import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";

/**
 * A button that sinks slightly the instant it's pressed, by mouse, finger or keyboard, and
 * eases back when let go. The press is fast and the release is slower, so the feedback
 * lands before the click does. Pure CSS; only `transform` changes, so nothing around it
 * moves.
 */
const css = `
.drape-press {
  transition: transform var(--dui-duration-base, 200ms) var(--dui-ease-spring, var(--dui-ease-out, ease-out));
}
.drape-press:active:not(:disabled) {
  transform: scale(var(--press-scale, 0.96));
  transition-duration: 60ms;
  transition-timing-function: ease-out;
}
@media (prefers-reduced-motion: reduce) {
  .drape-press { transition: none; }
  .drape-press:active:not(:disabled) { transform: none; filter: brightness(0.92); }
}
`;

export function Press({ className = "", ...props }: ComponentProps<typeof Button>) {
  return (
    <>
      <style href="drapeui-press" precedence="drapeui">
        {css}
      </style>
      <Button className={`drape-press ${className}`} {...props} />
    </>
  );
}
```

```tsx
<Press onClick={start}>Get started</Press>
<Press variant="outline" style={{ "--press-scale": 0.98 }}>Book a demo</Press>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `--press-scale` | `0.98` | `0.96` | `0.94` |
| Release | `--dui-duration-base` with `--dui-ease-spring` | same | same, bounces |

- Keep the press itself fast. A press that takes 400ms arrives after the click and feels ignored; see the button guide.

## Accessibility

- Works for mouse, touch and the keyboard.
- With reduced motion the button darkens slightly instead of shrinking.
