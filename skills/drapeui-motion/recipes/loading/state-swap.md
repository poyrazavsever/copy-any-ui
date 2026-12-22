---
name: state-swap
title: State swap
category: loading
summary: Content that changes between loading, done, empty and failed without anything jumping.
---

# State swap

A panel changes from loading to a list, from a list to "No invoices yet", from anything to "Couldn't load". The old content fades out, the new one fades in, and the panel's height glides between the two sizes, so the section under it slides instead of jumping.

## Use it for

- Any region that has states: lists, search results, dashboards, cards with an error state.
- Not for content that changes every second (a live counter); there, keep the size fixed.

## Build it

A client component. Give it a `stateKey` that changes when the content means a different state. It keeps the old content for a moment so it can fade out, and it animates its own height from the size before the change to the size after, then lets go. In the lab, switching from loading to a list moved the next section 98px over 11 frames (biggest step 30px); with reduced motion it moved in one step, as it should. The region is `aria-live="polite"` and `aria-busy` while it loads.

<!-- source: components/motion/state-swap.tsx -->
```tsx
"use client";

import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";

/**
 * A box whose content changes with its state (loading, done, failed, empty) without
 * jumping: the old content fades out, the new content fades in, and the box's height glides
 * from the old size to the new one, so everything under it moves smoothly instead of all at
 * once. Give each state a `key`; the box takes care of the rest. With reduced motion the
 * content swaps and the height changes at once.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-swap { position: relative; overflow: hidden; transition: height var(--dui-duration-slow, 300ms) var(--dui-ease-out, ease-out); }
.drape-swap__item { animation: drape-swap-in var(--dui-duration-slow, 300ms) var(--dui-ease-out, ease-out) both; }
.drape-swap__item[data-leaving] { position: absolute; inset: 0 0 auto 0; animation: drape-swap-out var(--dui-duration-base, 200ms) linear both; }
@keyframes drape-swap-in { from { opacity: 0; transform: translateY(calc(var(--dui-distance, 8px) * 0.75)); } }
@keyframes drape-swap-out { to { opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  .drape-swap { transition: none; }
  .drape-swap__item, .drape-swap__item[data-leaving] { animation: none; }
  .drape-swap__item[data-leaving] { display: none; }
}
}
`;

interface StateSwapProps {
  /** Changes whenever the content means a different state. */
  stateKey: string;
  children: ReactNode;
  className?: string;
}

export function StateSwap({ stateKey, children, className = "" }: StateSwapProps) {
  const box = useRef<HTMLDivElement>(null);
  const current = useRef<HTMLDivElement>(null);
  const [leaving, setLeaving] = useState<{ key: string; node: ReactNode } | null>(null);
  const last = useRef<{ key: string; node: ReactNode }>({ key: stateKey, node: children });
  /** The box's height before the latest change, kept up to date while nothing animates. */
  const height = useRef(0);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    height.current = el.offsetHeight;
    const ro = new ResizeObserver(() => {
      if (!el.style.height) height.current = el.offsetHeight;
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // When the state changes, keep the old content for a moment so it can fade out.
  if (last.current.key !== stateKey) {
    const prev = last.current;
    last.current = { key: stateKey, node: children };
    if (!leaving || leaving.key !== prev.key) setLeaving(prev);
  } else {
    last.current.node = children;
  }

  // Glide the height from the old content's size to the new one's.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs on purpose when the state changes
  useLayoutEffect(() => {
    const el = box.current;
    const now = current.current;
    if (!el || !now) return;
    const from = height.current;
    const to = now.offsetHeight;
    height.current = to;
    if (!from || Math.abs(from - to) < 1 || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    el.style.height = `${from}px`;
    el.getBoundingClientRect();
    el.style.height = `${to}px`;
    const done = () => {
      el.style.height = "";
      el.removeEventListener("transitionend", end);
    };
    // Only the box's own height transition counts, not one bubbling up from inside.
    const end = (e: TransitionEvent) => {
      if (e.target === el && e.propertyName === "height") done();
    };
    el.addEventListener("transitionend", end);
    const t = setTimeout(done, 700);
    return () => {
      clearTimeout(t);
      el.removeEventListener("transitionend", end);
    };
  }, [stateKey]);

  return (
    <div
      ref={box}
      className={`drape-swap ${className}`}
      aria-live="polite"
      aria-busy={stateKey === "loading"}
    >
      <style href="drapeui-state-swap" precedence="drapeui">
        {css}
      </style>
      {leaving && (
        <div
          key={`leaving-${leaving.key}`}
          className="drape-swap__item"
          data-leaving=""
          aria-hidden
          onAnimationEnd={() => setLeaving(null)}
        >
          {leaving.node}
        </div>
      )}
      <div key={stateKey} ref={current} className="drape-swap__item">
        {children}
      </div>
    </div>
  );
}
```

```tsx
<StateSwap stateKey={status}>
  {status === "loading" && <Rows />}
  {status === "done" && <List items={items} />}
  {status === "empty" && <Empty />}
  {status === "error" && <Retry />}
</StateSwap>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| height | `--dui-duration-slow`, ease-out | the same | `--dui-ease-spring` |
| entrance | fade only | fade and rise `--dui-distance` × 0.75 | rise further |

## Accessibility

- A polite live region, so the new state is announced; `aria-busy` while loading.
- With reduced motion the content swaps and the height changes at once.
