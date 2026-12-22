---
name: route-progress
title: Route progress
category: transition
summary: A thin bar across the top while the next page loads, that never flashes for fast pages.
---

# Route progress

A thin bar across the top of the screen creeps forward while the next page loads, then fills and fades when it arrives: the same signal as a browser's own loading bar, for apps that change pages without a full reload.

## Use it for

- Navigations that can take more than a moment: a page that fetches data before it shows.
- Not for loads that are always instant, and not instead of a skeleton when the page itself can show early.

## Build it

A client component with one prop, `loading`. Three details make it honest:

- **It waits before it shows** (150ms by default). Most navigations finish sooner, and a bar that flashes for 80ms reads as a glitch. In the lab, a page that loaded in 80ms never showed the bar.
- **It never claims to be done.** It creeps toward 90%, in smaller and smaller steps, and only fills to 100% when the page has arrived.
- **It fills, then fades.** A bar that vanishes at 60% looks like a failure.

Only `transform: scaleX()` and opacity change. It's a `progressbar` with a value for screen readers, hidden from them when it isn't showing. Pass `contained` to pin it to the top of a panel instead of the screen.

<!-- source: components/motion/route-progress.tsx -->
```tsx
"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A thin bar across the top of the screen while the next page loads, the way a browser's
 * own loading bar would. It waits a moment before it shows, so fast pages never flash it;
 * it creeps toward 90% without ever claiming to be done, then fills and fades when the page
 * arrives. Pass `loading` while a navigation is pending.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-route-progress { position: fixed; inset: 0 0 auto 0; height: 3px; z-index: 60; pointer-events: none;
  opacity: 0; transition: opacity var(--dui-duration-base, 200ms) linear; }
.drape-route-progress[data-shown] { opacity: 1; }
.drape-route-progress[data-contained] { position: absolute; }
.drape-route-progress > span { display: block; height: 100%; width: 100%; transform-origin: 0 50%;
  background: var(--progress-color, var(--primary, currentColor));
  box-shadow: 0 0 8px var(--progress-color, var(--primary, currentColor));
  transform: scaleX(var(--p, 0)); transition: transform var(--dui-duration-slow, 300ms) var(--dui-ease-out, ease-out); }
@media (prefers-reduced-motion: reduce) {
  .drape-route-progress > span { transition: none; }
}
}
`;

interface RouteProgressProps {
  loading: boolean;
  /** How long a load must take before the bar shows, in ms. */
  delay?: number;
  color?: string;
  /** Sit at the top of the nearest positioned parent instead of the screen. */
  contained?: boolean;
}

export function RouteProgress({ loading, delay = 150, color, contained }: RouteProgressProps) {
  const [shown, setShown] = useState(false);
  const [p, setP] = useState(0);
  const timers = useRef<number[]>([]);
  const shownRef = useRef(false);

  useEffect(() => {
    const clear = () => {
      for (const t of timers.current) clearTimeout(t);
      timers.current = [];
    };
    clear();
    if (loading) {
      setP(0);
      timers.current.push(
        window.setTimeout(() => {
          shownRef.current = true;
          setShown(true);
          // Creep toward 90%: big steps first, smaller ones later. Never "done" until it is.
          let value = 0.15;
          setP(value);
          const creep = () => {
            value += (0.9 - value) * 0.18;
            setP(value);
            timers.current.push(window.setTimeout(creep, 350));
          };
          timers.current.push(window.setTimeout(creep, 350));
        }, delay),
      );
    } else {
      // Only a bar that showed fills up and fades; a fast load never showed one.
      if (shownRef.current) {
        shownRef.current = false;
        setP(1);
        timers.current.push(window.setTimeout(() => setShown(false), 320));
        timers.current.push(window.setTimeout(() => setP(0), 600));
      }
    }
    return clear;
  }, [loading, delay]);

  return (
    <div
      className="drape-route-progress"
      data-shown={shown ? "" : undefined}
      data-contained={contained ? "" : undefined}
      data-probe-progress={p.toFixed(2)}
      style={color ? ({ "--progress-color": color } as React.CSSProperties) : undefined}
      role="progressbar"
      aria-label="Loading page"
      aria-hidden={!shown}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(p * 100)}
    >
      <style href="drapeui-route-progress" precedence="drapeui">
        {css}
      </style>
      <span style={{ "--p": p } as React.CSSProperties} />
    </div>
  );
}
```

```tsx
const [loading, setLoading] = useState(false);
<RouteProgress loading={loading} />
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `delay` (ms) | `200` | `150` | `100` |
| height | `2px` | `3px` | `3px`, with glow |

## Accessibility

- It has a role and a value, and is hidden from screen readers while it isn't showing.
- With reduced motion the bar jumps between values instead of sliding.
