---
name: undo-send
title: Undo send
category: button
summary: A send button with a grace period: it counts down with a ring and offers Undo before it sends.
---

# Undo send

Press Send and it counts down a few seconds with a ring closing around the number, while an Undo button widens in next to it. Undo stops it; otherwise it sends when the ring closes. For messages and anything people send by mistake.

## Use it for

- Messages, emails, posts, anything people regret sending.
- Not when the action has to happen right away.

## Build it

The ring is a CSS animation that runs for `wait` seconds; the number counts down from a timer. Undo sits in a grid that opens from `0fr`, and while hidden it's `inert`. The countdown is announced once ("Sending in 5 seconds"), not every second. Undo cancels the timer.

<!-- source: components/motion/undo-send.tsx -->
```tsx
"use client";

import { Send, Undo2 } from "lucide-react";
import { type ComponentProps, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

/**
 * A send button with a grace period: press Send and it counts down a few seconds with a
 * ring closing around the number, while an Undo button sits next to it. Undo stops it;
 * otherwise it sends when the ring closes. For messages, emails and anything people send
 * by mistake. The countdown is announced once, not every second.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.cui-undo { display: inline-flex; align-items: center; gap: 0.4rem; }
.cui-undo-count { position: relative; display: inline-grid; place-items: center; width: 1.35em; height: 1.35em; font-size: 0.8em; font-variant-numeric: tabular-nums; }
.cui-undo-count svg { position: absolute; inset: 0; transform: rotate(-90deg); }
.cui-undo-count circle { fill: none; stroke: currentColor; stroke-width: 2; stroke-dasharray: 44; stroke-linecap: round;
  animation: cui-undo-ring var(--wait) linear forwards; }
@keyframes cui-undo-ring { from { stroke-dashoffset: 0; } to { stroke-dashoffset: 44; } }
.cui-undo-again { display: grid; grid-template-columns: 0fr; opacity: 0; transition: grid-template-columns var(--cui-duration-slow, 320ms) var(--cui-ease-out, ease-out), opacity var(--cui-duration-base, 200ms); }
.cui-undo-again > * { min-width: 0; overflow: clip; }
.cui-undo[data-wait] .cui-undo-again { grid-template-columns: 1fr; opacity: 1; }
.cui-undo-label { display: inline-grid; }
.cui-undo-label > * { grid-area: 1 / 1; display: inline-flex; align-items: center; gap: 0.45em; justify-content: center; transition: opacity var(--cui-duration-base, 200ms), transform var(--cui-duration-slow, 320ms) var(--cui-ease-out, ease-out); }
.cui-undo-label > [aria-hidden="true"] { opacity: 0; transform: translateY(70%); }
@media (prefers-reduced-motion: reduce) { .cui-undo-count circle { animation: none; } .cui-undo-label > * { transform: none !important; } }
}
`;

type Phase = "idle" | "wait" | "sent";

export function UndoSend({
  wait = 5,
  onSend,
  ...props
}: Omit<ComponentProps<typeof Button>, "onClick"> & { wait?: number; onSend: () => void }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [left, setLeft] = useState(wait);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);

  const start = () => {
    if (phase !== "idle") return;
    setPhase("wait");
    setLeft(wait);
    let n = wait;
    timer.current = setInterval(() => {
      n--;
      setLeft(n);
      if (n <= 0) {
        clearInterval(timer.current);
        setPhase("sent");
        onSend();
        timer.current = setTimeout(() => setPhase("idle"), 1800) as unknown as ReturnType<
          typeof setInterval
        >;
      }
    }, 1000);
  };
  const undo = () => {
    clearInterval(timer.current);
    setPhase("idle");
  };

  return (
    <div className="cui-undo" data-wait={phase === "wait" || undefined}>
      <style href="copy-any-ui-undo-send" precedence="copy-any-ui">
        {css}
      </style>
      <Button {...props} aria-busy={phase === "wait"} onClick={start}>
        <span className="cui-undo-label">
          <span aria-hidden={phase !== "idle"}>
            <Send /> Send
          </span>
          <span aria-hidden={phase !== "wait"}>
            <span className="cui-undo-count" style={{ ["--wait" as string]: `${wait}s` }}>
              {phase === "wait" && (
                <svg aria-hidden viewBox="0 0 16 16">
                  <circle cx="8" cy="8" r="7" />
                </svg>
              )}
              {left}
            </span>
            Sending
          </span>
          <span aria-hidden={phase !== "sent"}>Sent</span>
        </span>
      </Button>
      <div className="cui-undo-again" inert={phase !== "wait"}>
        <div>
          <Button variant="ghost" onClick={undo}>
            <Undo2 /> Undo
          </Button>
        </div>
      </div>
      <span className="sr-only" aria-live="polite">
        {phase === "wait" ? `Sending in ${wait} seconds` : phase === "sent" ? "Sent" : ""}
      </span>
    </div>
  );
}
```

```tsx
<UndoSend wait={5} onSend={send} />
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `wait` (s) | `5` | `5` | `5` |

- Five seconds is the common choice; much shorter and people can't react.

## Accessibility

- Announced once, with Undo reachable by Tab.
- With reduced motion the ring stays still and only the number counts down.
