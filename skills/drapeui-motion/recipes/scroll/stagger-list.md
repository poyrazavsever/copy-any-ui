---
name: stagger-list
title: Stagger list
category: scroll
summary: A list or grid whose items enter one after another when it scrolls into view.
---

# Stagger list

When the list comes into view, its items rise and grow in one at a time, a few dozen milliseconds apart. The eye reads the order of the grid as it appears.

## Use it for

- A grid of features, logos, integrations or team members.
- A short list of steps or benefits.
- Not for long lists, tables or search results. Not for lists that change as the user works, like a todo list: it only plays once.

## Build it

One observer watches the whole list, so every item starts from the same moment. Each child is wrapped in an item (`li` for `ul`/`ol`, `div` otherwise) that carries its index. After twelve items the delay stops growing.

<!-- source: components/motion/stagger-list.tsx -->
```tsx
"use client";

import {
  Children,
  type CSSProperties,
  isValidElement,
  type ReactNode,
  useEffect,
  useRef,
} from "react";

/**
 * A list or grid whose items enter one after another when it scrolls into view.
 * Each child is wrapped in an item (`li` for lists, `div` otherwise) that carries its index.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-stagger-list > .drape-stagger-item {
  transition:
    opacity var(--dui-duration-slow, 420ms) var(--dui-ease-out, cubic-bezier(0.16, 1, 0.3, 1)),
    transform var(--dui-duration-slow, 420ms) var(--dui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1));
  transition-delay: calc(min(var(--i), var(--stagger-cap, 12)) * var(--stagger-step, var(--dui-stagger, 40ms)));
}
.drape-stagger-list[data-pending]:not([data-shown]) > .drape-stagger-item {
  opacity: 0;
  transform: translateY(var(--stagger-distance, 12px)) scale(var(--stagger-scale, 0.96));
}
@media (prefers-reduced-motion: reduce) {
  .drape-stagger-list[data-pending]:not([data-shown]) > .drape-stagger-item {
    opacity: 1;
    transform: none;
  }
}
}
`;

interface StaggerListProps {
  children: ReactNode;
  as?: "ul" | "ol" | "div";
  className?: string;
  itemClassName?: string;
  /** Time between items. Defaults to `--dui-stagger`. */
  stagger?: string;
  /** How far below its place each item starts, e.g. "12px". */
  distance?: string;
  /** Scale each item starts at. 1 for none. */
  scale?: number;
}

export function StaggerList({
  children,
  as: Tag = "div",
  className = "",
  itemClassName = "",
  stagger,
  distance,
  scale,
}: StaggerListProps) {
  // One ref type that fits whichever list tag is chosen.
  const ref = useRef<HTMLDivElement & HTMLUListElement & HTMLOListElement>(null);
  const Item = Tag === "div" ? "div" : "li";

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const show = () => el.setAttribute("data-shown", "");
    if (typeof IntersectionObserver === "undefined") return show();
    // Hidden only once the script runs, and never when already on screen: the list stays
    // readable if JavaScript is slow, fails or is off.
    if (el.getBoundingClientRect().top < window.innerHeight) return show();
    el.setAttribute("data-pending", "");
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          show();
          observer.disconnect();
        }
      },
      // A margin, not a share of the list: a list many screens tall never shows 15% of itself.
      { rootMargin: "0px 0px -12% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const style = {
    ...(stagger ? { "--stagger-step": stagger } : {}),
    ...(distance ? { "--stagger-distance": distance } : {}),
    ...(scale !== undefined ? { "--stagger-scale": scale } : {}),
  } as CSSProperties;

  return (
    <Tag ref={ref} className={`drape-stagger-list ${className}`} style={style}>
      <style href="drapeui-stagger-list" precedence="drapeui">
        {css}
      </style>
      {Children.toArray(children).map((child, i) => (
        <Item
          key={isValidElement(child) ? child.key : i}
          className={`drape-stagger-item ${itemClassName}`}
          style={{ "--i": i } as CSSProperties}
        >
          {child}
        </Item>
      ))}
    </Tag>
  );
}
```

```tsx
<StaggerList as="ul" className="grid grid-cols-3 gap-4" itemClassName="rounded-xl border p-4">
  {integrations.map((item) => (
    <IntegrationTile key={item.id} {...item} />
  ))}
</StaggerList>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `stagger` | `70ms` | `45ms` | `60ms` |
| `distance` | `6px` | `12px` | `20px` |
| `scale` | `1` | `0.96` | `0.9` |

- **Timing:** the curve comes from `--dui-ease-spring`, so springy designs pop and calm ones settle.
- **Grids:** the order follows the DOM, so a three-column grid fills row by row. That reads well; don't reorder it.
- **Minimal designs:** `scale={1}` and a small distance; let the stagger do the work.

## Accessibility

- With reduced motion all items are simply there.
- Items stay in the DOM in order, so screen readers read the list normally.
