---
name: progress-ring
title: Progress ring
category: button
summary: A round icon button for downloads and uploads: a ring draws around it, then the icon turns into a check.
---

# Progress ring

A round icon button for downloads and uploads. Press it and a ring draws around it as the work goes on; when it's done the arrow turns into a check and the button fills in. It runs an eased stand-in; swap in your real progress when you wire it up.

## Use it for

- Downloads and uploads next to a file name.
- Compact places where a full progress bar doesn't fit.

## Build it

The ring is an SVG circle whose `stroke-dashoffset` follows progress. The arrow and the check share one grid cell and swap with a spring. The button is `role="progressbar"` while busy, with `aria-valuenow`, so screen readers hear the percentage. The built-in progress is an eased stand-in over `duration` that slows near the end, which feels more honest than a steady fill; replace it with the real upload's progress.

<!-- source: components/motion/progress-ring.tsx -->
```tsx
"use client";

import { ArrowDown, Check } from "lucide-react";
import { type ComponentProps, type ReactNode, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

/**
 * A round icon button for downloads and uploads: press it and a ring draws around it as the
 * work goes on, then the icon turns into a check and the ring fills in. Pass real progress,
 * or let it run a stand-in. It's a progress bar too, so screen readers hear the percentage.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
  .cui-ring { position: relative; }
  .cui-ring-icons { display: inline-grid; }
}
.cui-ring > svg.cui-ring-track { position: absolute; inset: -4px; width: calc(100% + 8px); height: calc(100% + 8px); transform: rotate(-90deg); pointer-events: none; }
.cui-ring-track circle { fill: none; stroke-width: 2.5; }
.cui-ring-track .bg { stroke: color-mix(in oklab, currentColor 14%, transparent); }
.cui-ring-track .fg { stroke: var(--ring-color, var(--primary)); stroke-linecap: round; transition: stroke-dashoffset var(--cui-duration-base, 200ms) linear, opacity var(--cui-duration-base, 200ms); }
.cui-ring[data-phase="idle"] .cui-ring-track { opacity: 0; }
.cui-ring-icons > * { grid-area: 1 / 1; transition: transform var(--cui-duration-slow, 320ms) var(--cui-ease-spring, ease-out), opacity var(--cui-duration-base, 200ms); }
.cui-ring[data-phase="done"] .cui-ring-icons > :first-child, .cui-ring:not([data-phase="done"]) .cui-ring-icons > :last-child { opacity: 0; transform: scale(0.4); }
@keyframes cui-ring-nudge { 50% { transform: translateY(2px); } }
.cui-ring[data-phase="busy"] .cui-ring-icons > :first-child { animation: cui-ring-nudge 900ms var(--cui-ease-in-out, ease-in-out) infinite; }
.cui-ring[data-phase="done"] { background: var(--ring-color, var(--primary)); color: var(--primary-foreground); transition: background var(--cui-duration-base, 200ms); }
@media (prefers-reduced-motion: reduce) { .cui-ring-icons > * { transition: opacity var(--cui-duration-base, 200ms); transform: none !important; animation: none !important; } }
`;

const R = 22;
const C = 2 * Math.PI * R;

export function ProgressRing({
  label = "Download",
  icon = <ArrowDown />,
  duration = 2400,
  ...props
}: ComponentProps<typeof Button> & { label?: string; icon?: ReactNode; duration?: number }) {
  const [p, setP] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);
  const phase = p === null ? "idle" : p < 1 ? "busy" : "done";

  const run = () => {
    if (p !== null) return;
    const t0 = performance.now();
    setP(0);
    timer.current = setInterval(() => {
      // A stand-in that slows near the end, like real transfers.
      const t = Math.min(1, (performance.now() - t0) / duration);
      const v = 1 - (1 - t) ** 2;
      setP(v);
      if (t >= 1) {
        clearInterval(timer.current);
        timer.current = setTimeout(() => setP(null), 1600) as unknown as ReturnType<
          typeof setInterval
        >;
      }
    }, 80);
  };

  return (
    <Button
      size="icon-lg"
      variant="outline"
      className="cui-ring rounded-full"
      data-phase={phase}
      aria-label={label}
      onClick={run}
      {...props}
    >
      <style href="copy-any-ui-progress-ring" precedence="copy-any-ui">
        {css}
      </style>
      <span className="cui-ring-icons">
        {icon}
        <Check />
      </span>
      <svg aria-hidden className="cui-ring-track" viewBox="0 0 48 48">
        <circle className="bg" cx="24" cy="24" r={R} />
        <circle
          className="fg"
          cx="24"
          cy="24"
          r={R}
          strokeDasharray={C}
          strokeDashoffset={C * (1 - (p ?? 0))}
        />
      </svg>
      {phase === "busy" && (
        <span
          className="sr-only"
          role="progressbar"
          aria-valuenow={Math.round((p ?? 0) * 100)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={label}
        />
      )}
      <span className="sr-only" aria-live="polite">
        {phase === "done" ? "Done" : ""}
      </span>
    </Button>
  );
}
```

```tsx
<ProgressRing label="Download report" duration={2400} />
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `duration` (ms) | `2400` | `2400` | `2400` |

- `--ring-color` sets the ring and the finished fill; it defaults to the theme's primary.

## Accessibility

- Has a label, so it's a named button before and a progress bar during.
- With reduced motion the icons swap without moving.
