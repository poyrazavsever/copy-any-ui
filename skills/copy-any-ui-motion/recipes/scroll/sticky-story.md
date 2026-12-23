---
name: sticky-story
title: Sticky story
category: scroll
summary: Text steps scroll past while one visual stays pinned beside them and changes with each step.
---

# Sticky story

The page tells a story in three to five steps. The text scrolls normally; beside it, one visual stays pinned and crossfades to the next picture as each step crosses the middle of the screen. The active step is full strength, the others fade back.

## Use it for

- A workflow or product with a clear order: import, organise, share.
- Not for more than five steps, and not on phones: below 768px each step shows its own picture inline.

## Build it

A client component. An `IntersectionObserver` with a thin line across the middle of the screen (`rootMargin: -50% 0px -50% 0px`) picks the active step; CSS sticky positioning pins the visual. Nothing runs on scroll frames. Pass `steps` with a `title`, a `body` and a `visual` each.

<!-- source: components/motion/sticky-story.tsx -->
```tsx
"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

/**
 * A story told in steps: the text scrolls while one visual stays pinned beside it and
 * changes as each step reaches the middle of the screen. Below 768px, and with reduced
 * motion, each step simply shows its own visual inline; nothing is pinned.
 */
const css = `
.cui-sticky-story__visual > [data-step] {
  transition: opacity var(--cui-duration-slow, 400ms) var(--cui-ease-out, ease-out);
}
.cui-sticky-story__visual > [data-step]:not([data-active]) { opacity: 0; }
.cui-sticky-story__step { transition: opacity var(--cui-duration-base, 200ms) ease-out; }
.cui-sticky-story__step:not([data-active]) { opacity: 0.35; }
.cui-sticky-story__inline { display: none; }
@media (max-width: 767px), (prefers-reduced-motion: reduce) {
  .cui-sticky-story__visual { display: none; }
  .cui-sticky-story__inline { display: block; }
  .cui-sticky-story__step:not([data-active]) { opacity: 1; }
  .cui-sticky-story__step { min-height: 0 !important; }
}
`;

export interface StoryStep {
  title: string;
  body: ReactNode;
  visual: ReactNode;
}

export function StickyStory({ steps, className = "" }: { steps: StoryStep[]; className?: string }) {
  const [active, setActive] = useState(0);
  const refs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
        }
      },
      // A step is active while it crosses a thin line across the middle of the screen.
      { rootMargin: "-50% 0px -50% 0px" },
    );
    for (const el of refs.current) if (el) observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className={`grid gap-12 md:grid-cols-2 ${className}`}>
      <style href="copy-any-ui-sticky-story" precedence="copy-any-ui">
        {css}
      </style>
      <div>
        {steps.map((step, i) => (
          <div
            key={step.title}
            ref={(el) => {
              refs.current[i] = el;
            }}
            data-index={i}
            data-active={i === active ? "" : undefined}
            className="cui-sticky-story__step flex min-h-[70vh] flex-col justify-center gap-3 py-8"
          >
            <h3 className="font-heading text-2xl font-semibold">{step.title}</h3>
            <div className="text-muted-foreground">{step.body}</div>
            <div className="cui-sticky-story__inline mt-4">{step.visual}</div>
          </div>
        ))}
      </div>
      <div className="cui-sticky-story__visual sticky top-[15vh] grid h-[70vh] place-items-center">
        {steps.map((step, i) => (
          <div
            key={step.title}
            data-step
            data-active={i === active ? "" : undefined}
            className="col-start-1 row-start-1 w-full"
            aria-hidden={i !== active}
          >
            {step.visual}
          </div>
        ))}
      </div>
    </div>
  );
}
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| Crossfade | `--cui-duration-slow` | `--cui-duration-base` | `--cui-duration-base` |
| Step height | `80vh` | `70vh` | `60vh` |
| Inactive steps | `0.35` opacity | `0.35` | `0.25` |

- Keep every step one idea: a heading and two lines.
- Make the visuals the same size, so the crossfade reads as one picture changing.

## Accessibility

- With reduced motion and on phones nothing is pinned: every step shows its own visual inline and all steps are full strength.
- Hidden visuals carry `aria-hidden`.

Tested in Chromium, Firefox and WebKit.
