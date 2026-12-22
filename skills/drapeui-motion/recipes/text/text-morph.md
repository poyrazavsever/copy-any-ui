---
name: text-morph
title: Text morph
category: text
summary: A short label that morphs to the next: shared letters glide to their new places and the rest fade.
---

# Text morph

A short label that changes by morphing: letters the old and new words share glide to their new places, the rest fade out or in, and the box eases to its new width. "Billed monthly" to "Billed yearly" keeps "Billed " and its "ly"; "Follow" to "Following" just grows.

## Use it for

- Toggles and buttons whose label changes: follow, billing period, play and pause.
- Labels of a few words. Long sentences become a blur of moving letters.

## Build it

Each letter is keyed by itself plus how many of it came before, so shared letters match up between the two labels. After the change, each shared letter is moved from its old place to its new one with the Web Animations API (FLIP), new letters fade in, and a copy of each removed letter fades out where it was. The box's width animates too, so the button grows or shrinks smoothly. Screen readers get the new text, announced if you pass `announce`.

<!-- source: components/motion/text-morph.tsx -->
```tsx
"use client";

import { type CSSProperties, useLayoutEffect, useRef } from "react";

/**
 * A short label that changes by morphing: letters the old and new words share glide to
 * their new places, the rest fade out or in, and the box eases to its new width. "Monthly"
 * to "Yearly" keeps its "ly"; "Follow" to "Following" just grows. For toggles and labels
 * of a few words. Screen readers get the new text, announced if you pass `announce`.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-morph { position: relative; display: inline-block; white-space: pre; vertical-align: bottom; }
.drape-morph > span { display: inline-block; }
.drape-morph > [data-out] { position: absolute; top: 0; }
}
`;

// Each letter's key is the letter plus how many of it came before, so shared letters match up.
const keyed = (text: string) => {
  const seen: Record<string, number> = {};
  return Array.from(text).map((c) => {
    seen[c] = (seen[c] ?? 0) + 1;
    return { c, k: `${c}${seen[c]}` };
  });
};

export function TextMorph({
  text,
  announce = false,
  className = "",
}: {
  text: string;
  announce?: boolean;
  className?: string;
}) {
  const box = useRef<HTMLSpanElement>(null);
  const before = useRef<{ w: number; at: Map<string, { x: number; y: number; c: string }> } | null>(
    null,
  );
  const letters = keyed(text);

  // After each change: move shared letters from where they were, fade the rest.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the text changes
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const now = new Map<string, { x: number; y: number; c: string }>();
    const origin = el.getBoundingClientRect();
    for (const s of el.querySelectorAll<HTMLElement>("[data-k]")) {
      const r = s.getBoundingClientRect();
      now.set(s.dataset.k as string, {
        x: r.left - origin.left,
        y: r.top - origin.top,
        c: s.textContent ?? "",
      });
    }
    const prev = before.current;
    before.current = { w: origin.width, at: now };
    if (!prev || reduce) return;
    const ease = "cubic-bezier(0.2, 0.8, 0.2, 1)";
    const ms = 420;
    el.animate([{ width: `${prev.w}px` }, { width: `${origin.width}px` }], {
      duration: ms,
      easing: ease,
    });
    for (const s of el.querySelectorAll<HTMLElement>("[data-k]")) {
      const was = prev.at.get(s.dataset.k as string);
      const is = now.get(s.dataset.k as string);
      if (was && is)
        s.animate(
          [{ transform: `translate(${was.x - is.x}px, ${was.y - is.y}px)` }, { transform: "none" }],
          {
            duration: ms,
            easing: ease,
          },
        );
      else
        s.animate(
          [{ opacity: 0, filter: "blur(3px)", transform: "translateY(0.25em)" }, { opacity: 1 }],
          {
            duration: ms,
            delay: ms * 0.3,
            easing: ease,
            fill: "backwards",
          },
        );
    }
    // Letters that left: put a copy where each one was and fade it out.
    for (const [k, was] of prev.at) {
      if (now.has(k)) continue;
      const ghost = document.createElement("span");
      ghost.dataset.out = "";
      ghost.setAttribute("aria-hidden", "true");
      ghost.textContent = was.c;
      ghost.style.left = `${was.x}px`;
      el.append(ghost);
      ghost
        .animate(
          [{ opacity: 1 }, { opacity: 0, filter: "blur(3px)", transform: "translateY(-0.25em)" }],
          {
            duration: ms * 0.6,
            easing: "ease-out",
            fill: "forwards",
          },
        )
        .finished.then(() => ghost.remove());
    }
  }, [text]);

  return (
    <span className={className} style={{ display: "inline-block" } as CSSProperties}>
      <style href="drapeui-text-morph" precedence="drapeui">
        {css}
      </style>
      <span className="sr-only" aria-live={announce ? "polite" : undefined}>
        {text}
      </span>
      <span ref={box} aria-hidden className="drape-morph">
        {letters.map(({ c, k }) => (
          <span key={k} data-k={k}>
            {c}
          </span>
        ))}
      </span>
    </span>
  );
}
```

```tsx
<Button onClick={toggle}>
  <TextMorph text={following ? "Following" : "Follow"} />
</Button>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| Glide | `420ms`, spring-like curve | same | same |

- The button's width changes with the label, so leave room around it.

## Accessibility

- The current text is in a visually hidden copy; `announce` makes it a polite live region.
- With reduced motion the label simply swaps.
