---
name: scratch-reveal
title: Scratch reveal
category: button
summary: A scratch card: rub the foil and what's underneath shows through, with a button to reveal it at once.
---

# Scratch reveal

Rub the foil with the pointer or a finger and what's underneath shows through. Past about half scratched, the rest clears by itself. For a reward, a discount code or a reveal that should feel earned.

## Use it for

- Rewards, codes, surprises, a game moment.
- Not for content people need right away, like a price or a password.

## Build it

The foil is a `<canvas>` drawn with a metallic gradient and a label. Scratching draws with `globalCompositeOperation = "destination-out"`, which erases the foil along the stroke. Every so often it samples how much is clear; past 50% the canvas fades out. A Reveal button inside does the same for the keyboard and screen readers. The content underneath is in the page all along, marked `aria-hidden` until it's revealed, then announced once.

<!-- source: components/motion/scratch-reveal.tsx -->
```tsx
"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

/**
 * A scratch card: rub the foil with the pointer or a finger and what's underneath shows
 * through; past about half scratched, the rest clears by itself. For a reward, a code or a
 * reveal that should feel earned. A button inside lets keyboard and screen reader users
 * reveal it at once.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-scratch { position: relative; display: inline-grid; border-radius: var(--scratch-radius, 0.9rem); overflow: clip; touch-action: none; }
.drape-scratch > div { grid-area: 1 / 1; }
.drape-scratch canvas { position: absolute; inset: 0; width: 100%; height: 100%; cursor: grab; transition: opacity var(--dui-duration-slow, 320ms) var(--dui-ease-out, ease-out); }
.drape-scratch[data-clear] canvas { opacity: 0; pointer-events: none; }
.drape-scratch-skip { position: absolute; right: 0.5rem; bottom: 0.4rem; font-size: 0.7rem; opacity: 0.8; text-decoration: underline; }
.drape-scratch[data-clear] .drape-scratch-skip { display: none; }
}
`;

export function ScratchReveal({
  children,
  label = "Scratch me",
  onReveal,
}: {
  /** What's underneath. */
  children: ReactNode;
  /** Printed on the foil. */
  label?: string;
  onReveal?: () => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [clear, setClear] = useState(false);

  useEffect(() => {
    const c = canvas.current;
    const b = box.current;
    if (!c || !b) return;
    const dpr = window.devicePixelRatio || 1;
    c.width = b.offsetWidth * dpr;
    c.height = b.offsetHeight * dpr;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const s = getComputedStyle(b);
    const g = ctx.createLinearGradient(0, 0, c.width, c.height);
    g.addColorStop(0, s.getPropertyValue("--scratch-a").trim() || "#c9c9cf");
    g.addColorStop(0.5, s.getPropertyValue("--scratch-b").trim() || "#ececf0");
    g.addColorStop(1, s.getPropertyValue("--scratch-a").trim() || "#b8b8c0");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.font = `600 ${14 * dpr}px ${s.fontFamily}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, c.width / 2, c.height / 2);
    ctx.globalCompositeOperation = "destination-out";
  }, [label]);

  const reveal = () => {
    setClear(true);
    onReveal?.();
  };

  const scratch = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (clear || e.buttons === 0) return;
    const c = e.currentTarget;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const r = c.getBoundingClientRect();
    const dpr = c.width / r.width;
    ctx.beginPath();
    ctx.arc((e.clientX - r.left) * dpr, (e.clientY - r.top) * dpr, 16 * dpr, 0, Math.PI * 2);
    ctx.fill();
    // Check every so often how much is gone.
    if (Math.random() < 0.15) {
      const data = ctx.getImageData(0, 0, c.width, c.height).data;
      let gone = 0;
      for (let i = 3; i < data.length; i += 64) if (data[i] === 0) gone++;
      if (gone / (data.length / 64) > 0.5) reveal();
    }
  };

  return (
    <div ref={box} className="drape-scratch" data-clear={clear || undefined}>
      <style href="drapeui-scratch-reveal" precedence="drapeui">
        {css}
      </style>
      <div aria-hidden={!clear}>{children}</div>
      <span className="sr-only" aria-live="polite">
        {clear ? "Revealed" : ""}
      </span>
      <canvas ref={canvas} aria-hidden onPointerDown={scratch} onPointerMove={scratch} />
      <button type="button" className="drape-scratch-skip" onClick={reveal}>
        Reveal
      </button>
    </div>
  );
}
```

```tsx
<ScratchReveal label="Scratch me" onReveal={track}>
  <div className="p-8 font-mono text-2xl">DRAPE-20</div>
</ScratchReveal>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| Clears at | `50%` | `50%` | `40%` |

- `--scratch-radius` rounds the card.

## Accessibility

- The Reveal button is reachable by Tab and reveals everything at once.
- Revealing is announced once, through a live region.
