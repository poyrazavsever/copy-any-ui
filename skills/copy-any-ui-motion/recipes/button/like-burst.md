---
name: like-burst
title: Like burst
category: button
summary: A like toggle: the heart fills with a pop and a ring of dots bursts out; turning it off just empties it.
---

# Like burst

A like, favourite or star toggle. Turning it on fills the heart with a pop and sends a small ring of dots outward; turning it off just empties it, without a show.

## Use it for

- Likes, favourites, saves and stars on content.
- Not for settings toggles: use a switch.

## Build it

A real toggle button with `aria-pressed`. The pop and the dots are CSS animations that play when it turns on; only `transform` and `opacity` move, so nothing around it shifts. Pass a `label` that says what is liked.

<!-- source: components/motion/like-burst.tsx -->
```tsx
"use client";

import { Heart } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { Button } from "@/components/ui/button";

/**
 * A like (or favourite, or star) toggle: turning it on fills the heart with a pop and sends
 * a small ring of dots outward; turning it off just empties it. It's a real toggle
 * (`aria-pressed`), so screen readers hear whether it's on. Only `transform` and
 * `opacity` move, so the layout never does.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
@keyframes cui-like-pop { 0% { transform: scale(0.6); } 55% { transform: scale(var(--pop-scale, 1.3)); } 100% { transform: scale(1); } }
@keyframes cui-like-dot { 0% { transform: rotate(var(--a)) translateY(0) scale(1); opacity: 1; } 100% { transform: rotate(var(--a)) translateY(calc(-1 * var(--like-reach, 14px))) scale(0); opacity: 0; } }
.cui-like { position: relative; display: inline-grid; place-items: center; }
.cui-like svg { transition: fill var(--cui-duration-fast, 120ms), color var(--cui-duration-fast, 120ms); }
[aria-pressed="true"] .cui-like svg { fill: var(--like-color, var(--destructive)); color: var(--like-color, var(--destructive)); animation: cui-like-pop var(--cui-duration-slow, 320ms) var(--cui-ease-spring, var(--cui-ease-out, ease-out)); }
.cui-like i { position: absolute; left: 50%; top: 50%; width: 4px; height: 4px; margin: -2px; border-radius: 9999px; background: var(--like-color, var(--destructive)); opacity: 0; pointer-events: none; }
[aria-pressed="true"] .cui-like i { animation: cui-like-dot var(--cui-duration-slow, 320ms) var(--cui-ease-out, ease-out) both; }
@media (prefers-reduced-motion: reduce) {
  [aria-pressed="true"] .cui-like svg, [aria-pressed="true"] .cui-like i { animation: none; }
}
}
`;

type LikeBurstProps = Omit<ComponentProps<typeof Button>, "onClick"> & {
  defaultLiked?: boolean;
  /** What it likes, for screen readers: "Like this post". */
  label?: string;
  onChange?: (liked: boolean) => void;
};

export function LikeBurst({
  defaultLiked = false,
  label = "Like",
  onChange,
  variant = "ghost",
  size = "icon",
  ...props
}: LikeBurstProps) {
  const [liked, setLiked] = useState(defaultLiked);
  return (
    <Button
      variant={variant}
      size={size}
      {...props}
      aria-label={label}
      aria-pressed={liked}
      onClick={() => {
        setLiked(!liked);
        onChange?.(!liked);
      }}
    >
      <style href="copy-any-ui-like-burst" precedence="copy-any-ui">
        {css}
      </style>
      <span className="cui-like">
        <Heart />
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <i key={a} style={{ ["--a" as string]: `${a}deg` }} />
        ))}
      </span>
    </Button>
  );
}
```

```tsx
<LikeBurst label="Like this post" onChange={(liked) => save(liked)} />
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `--pop-scale` | `1.15` | `1.3` | `1.4` |
| `--like-reach` | `10px` | `14px` | `18px` |
| Colour | `--like-color`, default `--destructive` | same | same |

## Accessibility

- Screen readers hear "Like this post, toggle button, pressed" or "not pressed".
- With reduced motion the heart fills without the pop or the dots.
