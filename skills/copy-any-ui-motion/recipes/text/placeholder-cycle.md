---
name: placeholder-cycle
title: Placeholder cycle
category: text
summary: A search field whose example hints roll through one after another until someone types.
---

# Placeholder cycle

A search field whose hint cycles through examples ("Try 'motion tokens'", "Try 'reduced motion'"), each rolling up into place, to show what people can ask. The cycling stops once there's text in the field.

## Use it for

- Search and AI prompt fields, where examples teach what's possible.
- Not as the only label; the field still needs a real name.

## Build it

The hints are a layer over the input, `aria-hidden` and ignoring the pointer, so the field's accessible name is its `label` and screen readers aren't read a carousel. They hide as soon as the field has a value (`:not(:placeholder-shown)` with a blank placeholder). Hint padding is `--ph-pad`; match it to the input's own.

<!-- source: components/motion/placeholder-cycle.tsx -->
```tsx
"use client";

import { type ComponentProps, useEffect, useState } from "react";

/**
 * A search field whose hint cycles through examples ("Try 'pricing'", "Try 'refund policy'"),
 * each one rolling up into place, to show what people can ask. The cycling stops once
 * there's text in the field. The field's accessible name is its `label`, not the moving
 * examples, so screen readers aren't read a carousel. With reduced motion the first
 * example stays put.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.cui-ph { position: relative; display: block; }
.cui-ph-hints { position: absolute; inset: 0; display: grid; align-items: center; pointer-events: none; overflow: clip;
  padding-inline: var(--ph-pad, 0.75rem); /* match the input's own padding */ color: var(--muted-foreground); }
.cui-ph-hints > span { grid-area: 1 / 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  transition: transform var(--cui-duration-slow, 320ms) var(--cui-ease-out, ease-out), opacity var(--cui-duration-base, 200ms); }
.cui-ph-hints > [data-pos="next"] { transform: translateY(100%); opacity: 0; }
.cui-ph-hints > [data-pos="past"] { transform: translateY(-100%); opacity: 0; }
.cui-ph:has(input:not(:placeholder-shown)) .cui-ph-hints { visibility: hidden; }
@media (prefers-reduced-motion: reduce) { .cui-ph-hints > span { transition: none; } }
}
`;

export function PlaceholderCycle({
  label,
  hints,
  interval = 2600,
  className = "",
  ...input
}: Omit<ComponentProps<"input">, "placeholder"> & {
  /** The field's name for screen readers: "Search the docs". */
  label: string;
  hints: string[];
  interval?: number;
}) {
  const [i, setI] = useState(0);
  const [typed, setTyped] = useState(false);
  useEffect(() => {
    if (typed || hints.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((n) => (n + 1) % hints.length), interval);
    return () => clearInterval(id);
  }, [typed, hints.length, interval]);
  return (
    <span className="cui-ph">
      <style href="copy-any-ui-placeholder-cycle" precedence="copy-any-ui">
        {css}
      </style>
      <input
        aria-label={label}
        placeholder=" "
        className={className}
        {...input}
        onInput={(e) => {
          setTyped(e.currentTarget.value !== "");
          input.onInput?.(e);
        }}
      />
      <span aria-hidden className="cui-ph-hints">
        {hints.map((h, n) => (
          <span
            key={h}
            data-pos={
              n === i ? "now" : n === (i + hints.length - 1) % hints.length ? "past" : "next"
            }
          >
            {h}
          </span>
        ))}
      </span>
    </span>
  );
}
```

```tsx
<PlaceholderCycle label="Search the docs" hints={["Try “motion tokens”", "Try “reduced motion”"]} className="h-12 w-full rounded-xl border px-3" />
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `interval` (ms) | `3200` | `2600` | `2000` |

## Accessibility

- The field is named by `label`; hints are hidden from screen readers.
- With reduced motion the first hint stays put.
