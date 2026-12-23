---
name: loading-dots
title: Loading dots
category: button
summary: A button that says what it is doing, with three dots that rise one after another, and never changes width.
---

# Loading dots

While it works, "Place order" becomes "Placing order" with three dots that rise and fall one after another. Both labels share one grid cell, so the button is as wide as the longer one from the start and never changes width. A second press does nothing.

## Use it for

- Any submit that takes a second or more and can't be undone, like an order or a payment.
- `LoadingDots` alone wherever a short "working" sign fits: "Saving<LoadingDots />".

## Build it

The two labels are stacked with `grid-area: 1 / 1`; the hidden one is invisible but still takes up space. The dots are three `<i>` elements with one keyframe and staggered delays; hidden dots don't animate. While busy the button has `aria-busy` and ignores presses.

<!-- source: components/motion/loading-dots.tsx -->
```tsx
import type { ComponentProps, ReactNode } from "react";
import { Button } from "@/components/ui/button";

/**
 * A button that says what it's doing while it works: "Place order" becomes "Placing order"
 * with three dots that rise and fall one after another. Both labels share one grid cell,
 * so the button is as wide as the longer one from the start and never changes width.
 * While busy it's disabled for the pointer and marked `aria-busy`, so a second press does
 * nothing and screen readers hear it's working. Pure CSS animation.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
@keyframes cui-dots { 0%, 60%, 100% { transform: translateY(0); opacity: 0.35; } 30% { transform: translateY(-0.28em); opacity: 1; } }
.cui-dots-label { display: inline-grid; }
.cui-dots-label > * { grid-area: 1 / 1; display: inline-flex; align-items: center; justify-content: center; gap: inherit;
  transition: opacity var(--cui-duration-base, 200ms) var(--cui-ease-out, ease-out), transform var(--cui-duration-slow, 320ms) var(--cui-ease-out, ease-out); }
.cui-dots-label > [aria-hidden="true"] { opacity: 0; }
.cui-dots-label > [aria-hidden="true"]:first-child { transform: translateY(-70%); }
.cui-dots-label > [aria-hidden="true"]:last-child { transform: translateY(70%); }
.cui-dots { display: inline-flex; gap: 0.18em; margin-left: 0.2em; }
.cui-dots > i { width: 0.26em; height: 0.26em; border-radius: 9999px; background: currentColor;
  animation: cui-dots calc(var(--cui-duration-slow, 320ms) * 3.6) var(--cui-ease-in-out, ease-in-out) infinite; }
/* Hidden dots don't animate, so an idle button costs nothing. */
.cui-dots-label > [aria-hidden="true"] .cui-dots > i { animation: none; }
.cui-dots > i:nth-child(2) { animation-delay: calc(var(--cui-duration-slow, 320ms) * 0.4); }
.cui-dots > i:nth-child(3) { animation-delay: calc(var(--cui-duration-slow, 320ms) * 0.8); }
[aria-busy="true"] { cursor: progress; }
@media (prefers-reduced-motion: reduce) {
  .cui-dots > i { animation-duration: 2.4s; animation-name: cui-dots-fade; }
  .cui-dots-label > * { transform: none !important; }
  @keyframes cui-dots-fade { 0%, 100% { opacity: 0.35; } 50% { opacity: 1; } }
}
}
`;

/** Just the three dots, for use anywhere: "Saving<LoadingDots />". */
export function LoadingDots() {
  return (
    <span aria-hidden className="cui-dots">
      <style href="copy-any-ui-loading-dots" precedence="copy-any-ui">
        {css}
      </style>
      <i />
      <i />
      <i />
    </span>
  );
}

type BusyButtonProps = ComponentProps<typeof Button> & {
  busy: boolean;
  /** What it says while working, without the dots: "Placing order". */
  busyLabel: ReactNode;
};

export function BusyButton({ busy, busyLabel, children, onClick, ...props }: BusyButtonProps) {
  return (
    <Button
      {...props}
      aria-busy={busy}
      onClick={(e) => {
        if (!busy) onClick?.(e);
      }}
    >
      <style href="copy-any-ui-loading-dots" precedence="copy-any-ui">
        {css}
      </style>
      <span className="cui-dots-label">
        <span aria-hidden={busy}>{children}</span>
        <span aria-hidden={!busy}>
          {busyLabel}
          <LoadingDots />
        </span>
      </span>
    </Button>
  );
}
```

```tsx
<BusyButton busy={saving} busyLabel="Placing order" onClick={order}>
  Place order
</BusyButton>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| Dot cycle | `--cui-duration-slow` × 3.6 | same | same |

## Accessibility

- `aria-busy` while it works, and a second press is ignored.
- With reduced motion the dots pulse softly instead of rising.
