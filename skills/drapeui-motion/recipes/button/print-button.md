---
name: print-button
title: Print button
category: button
summary: A button that counts the steps of a job, rolling each number up, then says Printed.
---

# Print button

Press it and it counts the job: "Printing 1 / 5", each number rolling up into the next while a sheet of paper slides out of the printer icon, then it settles on "Printed". Good for any job with countable steps: pages, invites, files.

## Use it for

- Jobs with a known number of steps that take a few seconds.
- Not for a single quick action; use [loading to success](loading-success.md) instead.

## Build it

Every label sits in one grid cell, so the button is as wide as the longest label from the start and never jumps. The number is a column of digits in a clipped box, moved with `translateY` so each one rolls into the next. The paper sheet is a CSS animation timed to one step. The start and the end are announced through an `aria-live` region; the steps are not, so a screen reader isn't flooded.

<!-- source: components/motion/print-button.tsx -->
```tsx
"use client";

import { Check, Printer } from "lucide-react";
import { type ComponentProps, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

/**
 * A button for a job with countable steps, like printing pages or sending invites: it
 * counts "Printing 1 / 5", each number rolling up into the next, while a sheet of paper
 * slides out of the icon, then settles on "Printed". The width is reserved for the longest
 * label, so it never jumps. Screen readers hear the start and the end, not every step.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
  .drape-print-job { display: inline-grid; }
  .drape-print-icon { display: inline-grid; }
  .drape-print-icon { position: relative; }
  .drape-print-num { display: inline-grid; }
}
.drape-print-job { overflow: clip; }
.drape-print-job > * { grid-area: 1 / 1; display: inline-flex; align-items: center; justify-content: center; gap: 0.5em;
  transition: opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out), transform var(--dui-duration-slow, 320ms) var(--dui-ease-out, ease-out); }
.drape-print-job > [data-off] { opacity: 0; transform: translateY(80%); }
.drape-print-job > [data-off]:has(~ :not([data-off])) { transform: translateY(-80%); }
.drape-print-job svg { width: 0.95em; height: 0.95em; }
@keyframes drape-print-sheet { 0% { transform: translateY(-30%); opacity: 0; } 30% { opacity: 1; } 100% { transform: translateY(70%); opacity: 0; } }
.drape-print-icon > i { position: absolute; left: 28%; right: 28%; top: 55%; height: 55%; border-radius: 1px; background: currentColor; opacity: 0;
  animation: drape-print-sheet var(--step-ms) var(--dui-ease-in-out, ease-in-out) infinite; }
.drape-print-job > [data-off] .drape-print-icon > i { animation: none; }
.drape-print-num { overflow: clip; height: 1.2em; line-height: 1.2em; font-variant-numeric: tabular-nums; }
.drape-print-num > span { grid-area: 1 / 1; transition: transform var(--dui-duration-slow, 320ms) var(--dui-ease-out, ease-out); }
@media (prefers-reduced-motion: reduce) {
  .drape-print-icon > i { animation: none; }
  .drape-print-job > *, .drape-print-num > span { transition: opacity var(--dui-duration-base, 200ms); transform: none !important; }
}
`;

type Phase = "idle" | "busy" | "done";

export function PrintButton({
  total = 5,
  step = 650,
  label = "Print",
  busyLabel = "Printing",
  doneLabel = "Printed",
  ...props
}: ComponentProps<typeof Button> & {
  total?: number;
  step?: number;
  label?: string;
  busyLabel?: string;
  doneLabel?: string;
}) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [n, setN] = useState(1);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);

  const run = () => {
    if (phase !== "idle") return;
    setPhase("busy");
    setN(1);
    let i = 1;
    timer.current = setInterval(() => {
      i++;
      if (i > total) {
        clearInterval(timer.current);
        setPhase("done");
        timer.current = setTimeout(() => setPhase("idle"), 1800) as unknown as ReturnType<
          typeof setInterval
        >;
      } else setN(i);
    }, step);
  };

  return (
    <Button {...props} aria-busy={phase === "busy"} onClick={run}>
      <style href="drapeui-print-button" precedence="drapeui">
        {css}
      </style>
      <span className="drape-print-job" style={{ ["--step-ms" as string]: `${step}ms` }}>
        <span data-off={phase !== "idle" || undefined} aria-hidden={phase !== "idle"}>
          <Printer /> {label}
        </span>
        <span data-off={phase !== "busy" || undefined} aria-hidden={phase !== "busy"}>
          <span className="drape-print-icon">
            <Printer />
            <i />
          </span>
          {busyLabel}{" "}
          <span className="drape-print-num">
            {Array.from({ length: total }, (_, k) => k + 1).map((num) => (
              <span key={num} style={{ transform: `translateY(${(num - n) * 100}%)` }}>
                {num}
              </span>
            ))}
          </span>
          <span className="opacity-60">/ {total}</span>
        </span>
        <span data-off={phase !== "done" || undefined} aria-hidden={phase !== "done"}>
          <Check /> {doneLabel}
        </span>
      </span>
      <span className="sr-only" aria-live="polite">
        {phase === "busy" ? busyLabel : phase === "done" ? doneLabel : ""}
      </span>
    </Button>
  );
}
```

```tsx
<PrintButton total={5} />
<PrintButton total={12} label="Send invites" busyLabel="Sending" doneLabel="Sent" />
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `step` (ms) | `800` | `650` | `650` |

- The built-in timer is a stand-in. For a real job, replace it with your own count so the numbers match the work.

## Accessibility

- Announced at start and end only.
- With reduced motion the numbers change without rolling and the sheet doesn't move.
