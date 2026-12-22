---
name: view-transition
title: View transition
category: transition
summary: Page changes that crossfade, slide the way you're going, grow a picture into the next page, or open from the click.
---

# View transition

When the page changes, the old page doesn't just vanish: it crossfades into the new one, or slides away in the direction you're going, or the picture you clicked grows into the next page's picture. The browser's View Transitions API takes a snapshot of both pages and animates between them.

## Use it for

- Moving between pages of an app or a site, especially list → detail.
- **Shared element** (`sharedName`): a card's picture or title that becomes the next page's picture or title. The strongest of the kinds, because your eye never loses the thing you clicked.
- **Slide** (`forward` / `back`): pages that sit in an order, like steps or a menu.
- **Circle** and **wipe**: a launch or portfolio site, once in a while. They're showy; not for every link in an app.

## Build it

A client function, `changePage(update, { kind })`, wraps the state update that swaps the page. It sets `data-vt` on `<html>` for the length of the transition, so the CSS knows which kind to play; `<ViewTransitionStyles />` holds that CSS. The update runs inside `flushSync`, so React has rendered the new page by the time the browser takes its second snapshot.

- **Crossfade** is the browser's default; it gets the theme's duration and easing.
- **Slide** gives the page area its own name (`view-transition-name: page`) and animates only that, so a header with its own name stays perfectly still.
- **Shared element**: give the thumbnail on the list and the picture on the detail page the same name with `sharedName("work-atlas")`. Names must be unique on a page, so name only the one that's going to move.
- **Circle** opens from the click: pass the click event as `from`.

While a transition runs, the browser ignores clicks: in the lab, a second click 120ms into a 360ms transition was lost in every browser. Keep transitions around 300ms. With reduced motion every kind becomes a short crossfade (about 145ms measured). Where the API is missing, the page simply changes.

Move focus to the new page's heading after the change: a heading with `tabIndex={-1}` and `.focus()`. Otherwise a keyboard user's focus is dropped with the old page.

<!-- source: components/motion/view-transition.tsx -->
```tsx
"use client";

import { flushSync } from "react-dom";

/**
 * Page changes with the browser's View Transitions API: the old page and the new one are
 * snapshotted, and the change between them animates. One function, `changePage`, wraps the
 * state update that swaps the page; `kind` picks how it looks:
 *
 * - "fade": the pages crossfade.
 * - "forward" / "back": the content slides in the direction you're going; anything with a
 *   `view-transition-name` of its own (a header) stays put.
 * - "circle": the new page opens as a circle from the point you clicked.
 * - "wipe": the new page is uncovered from left to right.
 *
 * Give an element on the old page and one on the new page the same `view-transition-name`
 * (see `sharedName`) and the browser morphs one into the other: a thumbnail grows into the
 * page's picture. Where the API is missing, the page simply changes. With reduced motion,
 * every kind becomes a short crossfade. Render `<ViewTransitionStyles />` once.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
::view-transition-group(*),
::view-transition-old(*),
::view-transition-new(*) {
  animation-duration: var(--vt-duration, calc(var(--dui-duration-slow, 300ms) * 1.1));
  animation-timing-function: var(--dui-ease-out, cubic-bezier(0.16, 1, 0.3, 1));
}
/* Slide: only the page area moves; the rest of the screen stays still. */
html[data-vt="forward"]::view-transition-old(root), html[data-vt="forward"]::view-transition-new(root),
html[data-vt="back"]::view-transition-old(root), html[data-vt="back"]::view-transition-new(root) { animation: none; }
html[data-vt="forward"]::view-transition-old(page) { animation-name: drape-vt-fade-out, drape-vt-to-left; }
html[data-vt="forward"]::view-transition-new(page) { animation-name: drape-vt-fade-in, drape-vt-from-right; }
html[data-vt="back"]::view-transition-old(page) { animation-name: drape-vt-fade-out, drape-vt-to-right; }
html[data-vt="back"]::view-transition-new(page) { animation-name: drape-vt-fade-in, drape-vt-from-left; }
/* Circle: the new page grows out of the click. */
html[data-vt="circle"]::view-transition-old(root) { animation: none; }
html[data-vt="circle"]::view-transition-new(root) {
  animation: drape-vt-circle calc(var(--dui-duration-slow, 300ms) * 1.6) var(--dui-ease-in-out, ease-in-out);
}
/* Wipe: the new page is uncovered from left to right, with a soft edge of shadow. */
html[data-vt="wipe"]::view-transition-old(root) { animation: none; }
html[data-vt="wipe"]::view-transition-new(root) {
  animation: drape-vt-wipe calc(var(--dui-duration-slow, 300ms) * 1.6) var(--dui-ease-in-out, ease-in-out);
}
@keyframes drape-vt-fade-in { from { opacity: 0; } }
@keyframes drape-vt-fade-out { to { opacity: 0; } }
@keyframes drape-vt-from-right { from { transform: translateX(var(--vt-distance, 48px)); } }
@keyframes drape-vt-to-left { to { transform: translateX(calc(var(--vt-distance, 48px) * -1)); } }
@keyframes drape-vt-from-left { from { transform: translateX(calc(var(--vt-distance, 48px) * -1)); } }
@keyframes drape-vt-to-right { to { transform: translateX(var(--vt-distance, 48px)); } }
@keyframes drape-vt-circle {
  from { clip-path: circle(0 at var(--vt-x, 50%) var(--vt-y, 50%)); }
  to { clip-path: circle(var(--vt-r, 150vmax) at var(--vt-x, 50%) var(--vt-y, 50%)); }
}
@keyframes drape-vt-wipe { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
/* Reduced motion: whatever the kind, a short crossfade and nothing travels. */
html[data-vt="reduce"]::view-transition-group(*) { animation: none; }
html[data-vt="reduce"]::view-transition-old(*),
html[data-vt="reduce"]::view-transition-new(*) {
  animation-duration: var(--dui-duration-fast, 120ms);
  animation-timing-function: linear;
}
}
`;

export type PageChange = "fade" | "forward" | "back" | "circle" | "wipe";

interface ChangeOptions {
  kind?: PageChange;
  /** For "circle": the event whose position the circle opens from. */
  from?: { clientX: number; clientY: number };
}

/**
 * Run `update` (the state change that swaps the page) as a view transition. Resolves when
 * the animation has finished. Clicks are ignored by the browser while it runs, so keep it
 * short.
 */
export function changePage(update: () => void, { kind = "fade", from }: ChangeOptions = {}) {
  const root = document.documentElement;
  if (!("startViewTransition" in document)) {
    flushSync(update);
    return Promise.resolve();
  }
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.dataset.vt = reduce ? "reduce" : kind;
  if (from) {
    root.style.setProperty("--vt-x", `${from.clientX}px`);
    root.style.setProperty("--vt-y", `${from.clientY}px`);
    // Far enough to cover the farthest corner.
    const r = Math.hypot(
      Math.max(from.clientX, innerWidth - from.clientX),
      Math.max(from.clientY, innerHeight - from.clientY),
    );
    root.style.setProperty("--vt-r", `${r}px`);
  }
  const transition = document.startViewTransition(() => flushSync(update));
  return transition.finished.finally(() => {
    delete root.dataset.vt;
  });
}

/** Gives two elements, one on each page, the same name so the browser morphs one into the other. */
export const sharedName = (name: string) => ({ viewTransitionName: name });

export function ViewTransitionStyles() {
  return (
    <style href="drapeui-view-transition" precedence="drapeui">
      {css}
    </style>
  );
}
```

```tsx
const go = (next: Page, e?: React.MouseEvent) =>
  changePage(() => setPage(next), { kind: "forward", from: e });

<img src={item.cover} style={sharedName(`work-${item.id}`)} />
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| duration | 1.1 × `--dui-duration-slow` | the same | the same, with the spring easing on the groups |
| `--vt-distance` (slide) | `24px` | `48px` | `80px` |
| kind | `fade`, shared names | `forward` / `back` | `circle` on a few big moments |

## Accessibility

- Focus the new page's heading after every change; the lab measured it landing there in all three browsers.
- With reduced motion it's a short crossfade; nothing travels.
- Keep it short: clicks during the transition are ignored.
