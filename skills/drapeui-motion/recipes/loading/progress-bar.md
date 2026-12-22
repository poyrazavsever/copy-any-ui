---
name: progress-bar
title: Progress bar
category: loading
summary: A bar that glides between uneven progress reports, and turns indeterminate when the amount isn't known.
---

# Progress bar

Uploads report their progress in uneven jumps. This bar glides between the reports, so the progress reads as steady. When the amount isn't known (the server is processing), it becomes indeterminate: a short band slides across, saying "working" without promising a number.

## Use it for

- Uploads, downloads, exports, imports: anything with a real percentage.
- The indeterminate state for the part after it, when there's no number to show.
- Never a fake percentage: if you can't measure it, use the indeterminate state.

## Build it

Works in server components. The fill is scaled with `transform: scaleX(value)` and a transition, so every new value glides from the last one. In the lab the reports came every 350–600ms in jumps of 12–32%, and the biggest change between two frames was 8–9% of the bar in all three browsers; without the transition (reduced motion) it was 26–31%. Without a value it drops `aria-valuenow` and plays a sliding band. It's a real `progressbar` with a name and a value.

<!-- source: components/motion/progress-bar.tsx -->
```tsx
/**
 * A progress bar that moves smoothly between the values it's given, so jumpy updates (an
 * upload reporting every few hundred kilobytes) read as steady progress. Without a value it
 * becomes indeterminate: a short band slides across, saying "working" without a promise.
 * A real `progressbar` with a name and value. Works in server components.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-progress { position: relative; height: var(--progress-height, 6px); border-radius: 999px; overflow: hidden;
  background: color-mix(in oklab, var(--foreground, #000) 10%, transparent); }
.drape-progress__fill { position: absolute; inset: 0; border-radius: inherit; transform-origin: 0 50%;
  background: var(--progress-color, var(--primary, currentColor));
  transform: scaleX(var(--value, 0)); transition: transform var(--dui-duration-slow, 300ms) var(--dui-ease-out, ease-out); }
.drape-progress[data-indeterminate] .drape-progress__fill { width: 35%; transform: none; transition: none;
  animation: drape-progress-slide 1.2s var(--dui-ease-in-out, ease-in-out) infinite; }
@keyframes drape-progress-slide { from { translate: -100% 0; } to { translate: 290% 0; } }
@media (prefers-reduced-motion: reduce) {
  .drape-progress__fill { transition: none; }
  .drape-progress[data-indeterminate] .drape-progress__fill { width: 100%; animation: drape-progress-pulse 1.6s ease-in-out infinite; }
  @keyframes drape-progress-pulse { 50% { opacity: 0.45; } }
}
}
`;

interface ProgressBarProps {
  /** 0–1, or undefined while the amount isn't known. */
  value?: number;
  label: string;
  className?: string;
}

export function ProgressBar({ value, label, className = "" }: ProgressBarProps) {
  const known = typeof value === "number";
  const v = known ? Math.min(1, Math.max(0, value)) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={known ? 0 : undefined}
      aria-valuemax={known ? 100 : undefined}
      aria-valuenow={known ? Math.round(v * 100) : undefined}
      data-indeterminate={known ? undefined : ""}
      className={`drape-progress ${className}`}
      style={{ "--value": v } as React.CSSProperties}
    >
      <style href="drapeui-progress-bar" precedence="drapeui">
        {css}
      </style>
      <span className="drape-progress__fill" />
    </div>
  );
}
```

```tsx
<ProgressBar value={uploaded / size} label="Upload progress" />
<ProgressBar label="Processing" />
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| glide | `--dui-duration-slow` × 1.5 | `--dui-duration-slow` | `--dui-duration-base` |
| `--progress-height` | `4px` | `6px` | `8px` |

## Accessibility

- `role="progressbar"` with a name, and a value while one is known.
- Say the percentage in text too, in a polite live region, if people need it.
- With reduced motion the bar jumps between values, and the indeterminate band becomes a slow pulse.
