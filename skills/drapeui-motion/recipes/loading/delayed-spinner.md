---
name: delayed-spinner
title: Delayed spinner
category: loading
summary: A spinner that shows only when a wait is long enough to need one, and then stays long enough to be seen.
---

# Delayed spinner

A spinner that knows when to keep quiet. If the answer comes quickly, it never appears; if the wait is long, it shows; if the wait is only just long, it stays long enough to be read rather than flickering.

## Use it for

- Any wait whose length you don't know: a search, a list loading, a save.
- Inside the thing that's loading (a panel, a button), not as a full-screen overlay.
- When you know what's coming and its size, a [skeleton](../button/shimmer.md) is better.

## Build it

`useDelayedFlag(pending, delay, minimum)` turns "is it pending" into "should the spinner show": not before `delay` (300ms), and once shown, for at least `minimum` (500ms). In the lab, a 100ms load showed no spinner at all, a 400ms load showed it for exactly 500ms, and a 1.5s load for 1.2s. The same loads with a spinner that showed at once flashed it for 117ms on the fast one.

`DelayedSpinner` is one ring with `role="status"` and a label, so screen readers hear "Loading invoices" once. With reduced motion it pulses slowly instead of spinning.

<!-- source: components/motion/delayed-spinner.tsx -->
```tsx
"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Keeps a loading indicator honest: it shows only if the wait lasts longer than `delay`,
 * and once shown it stays at least `minimum`, so a fast answer never makes it flash and a
 * slightly slow one never makes it flicker. Returns whether to show it.
 */
export function useDelayedFlag(pending: boolean, delay = 300, minimum = 500) {
  const [shown, setShown] = useState(false);
  const since = useRef(0);

  useEffect(() => {
    if (pending) {
      const t = setTimeout(() => {
        since.current = performance.now();
        setShown(true);
      }, delay);
      return () => clearTimeout(t);
    }
    if (!shown) return;
    const left = minimum - (performance.now() - since.current);
    if (left <= 0) {
      setShown(false);
      return;
    }
    const t = setTimeout(() => setShown(false), left);
    return () => clearTimeout(t);
  }, [pending, delay, minimum, shown]);

  return shown;
}

/**
 * A spinner that only appears when the wait is long enough to need one, and then stays long
 * enough to be seen. One element, one rotating border; `role="status"` with a label, so
 * screen readers hear "Loading" once. With reduced motion it pulses slowly instead of
 * spinning.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-spinner { display: inline-flex; align-items: center; gap: 0.5rem; color: var(--muted-foreground, #666); font-size: 0.875rem;
  animation: drape-spinner-in var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out) both; }
.drape-spinner__ring { width: var(--spinner-size, 1.1em); height: var(--spinner-size, 1.1em); border-radius: 999px;
  border: 2px solid color-mix(in oklab, currentColor 22%, transparent); border-top-color: var(--spinner-color, var(--foreground, currentColor));
  animation: drape-spin 700ms linear infinite; }
@keyframes drape-spin { to { rotate: 1turn; } }
@keyframes drape-spinner-in { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  .drape-spinner__ring { animation: drape-spinner-pulse 1.6s ease-in-out infinite; border-top-color: color-mix(in oklab, currentColor 22%, transparent); }
  @keyframes drape-spinner-pulse { 50% { opacity: 0.4; } }
}
}
`;

interface DelayedSpinnerProps {
  pending: boolean;
  label?: string;
  /** Show the label next to the ring, not only to screen readers. */
  showLabel?: boolean;
  delay?: number;
  minimum?: number;
}

export function DelayedSpinner({
  pending,
  label = "Loading",
  showLabel = false,
  delay,
  minimum,
}: DelayedSpinnerProps) {
  const shown = useDelayedFlag(pending, delay, minimum);
  return (
    <>
      <style href="drapeui-delayed-spinner" precedence="drapeui">
        {css}
      </style>
      {shown && (
        <span className="drape-spinner" role="status" data-spinner="">
          <span className="drape-spinner__ring" aria-hidden />
          <span className={showLabel ? undefined : "sr-only"}>{label}</span>
        </span>
      )}
    </>
  );
}
```

```tsx
<DelayedSpinner pending={isLoading} label="Loading invoices" showLabel />
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `delay` (ms) | `400` | `300` | `250` |
| `minimum` (ms) | `600` | `500` | `450` |

## Accessibility

- `role="status"` with a real label; the ring itself is hidden from screen readers.
- Mark the loading region `aria-busy` while it waits.
- With reduced motion it pulses instead of spinning.
