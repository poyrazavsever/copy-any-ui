---
name: slide-tabs
title: Slide tabs
category: transition
summary: Tabs whose panel slides in from the side of the tab you picked, with an underline that glides along.
---

# Slide tabs

Pick a tab to the right and the new panel slides in from the right; pick one to the left and it comes from the left. The underline glides to the new tab. The panels feel laid out in a row, so you know where you are.

## Use it for

- Tabs inside a page: settings sections, a dashboard's views, a product's details.
- Not for tabs that load whole new pages; use a [view transition](view-transition.md) there.

## Build it

A client component with an accessible tab list: `role="tablist"`, `aria-selected`, one tab stop (`tabIndex` 0 on the chosen tab), and the arrow keys, Home and End move between tabs. The panel gets a new `key` when the tab changes, which restarts its entrance; `--dir` (1 or -1) says which side it comes from. The underline is one element moved with `transform` and sized to the chosen tab. In the lab the panel settled in 300ms and nothing shifted.

<!-- source: components/motion/slide-tabs.tsx -->
```tsx
"use client";

import { type ReactNode, useId, useRef, useState } from "react";

/**
 * Tabs whose content slides in from the side of the tab you picked: choose a tab to the
 * right and the new panel comes from the right, so the panels feel laid out in a row. The
 * underline glides to the new tab. Arrow keys move between tabs, as in any tab list. With
 * reduced motion the panel fades and the underline jumps.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-slide-tabs__list { position: relative; display: flex; gap: 0.25rem; border-bottom: 1px solid var(--border, #e5e5e5); }
.drape-slide-tabs__tab { all: unset; box-sizing: border-box; cursor: pointer; padding: 0.6rem 0.9rem; font-size: 0.875rem; font-weight: 500;
  color: var(--muted-foreground, #666); border-radius: 0.4rem 0.4rem 0 0; transition: color var(--dui-duration-fast, 120ms) linear; }
.drape-slide-tabs__tab[aria-selected="true"] { color: var(--foreground, #000); }
.drape-slide-tabs__tab:focus-visible { outline: 2px solid var(--ring, currentColor); outline-offset: -2px; }
.drape-slide-tabs__bar { position: absolute; bottom: -1px; left: 0; height: 2px; background: var(--foreground, #000);
  width: var(--w, 0); transform: translateX(var(--x, 0));
  transition: transform var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out), width var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out); }
.drape-slide-tabs__panel { animation: drape-tab-in var(--dui-duration-slow, 300ms) var(--dui-ease-out, ease-out) both; }
.drape-slide-tabs__panel:focus-visible { outline: 2px solid var(--ring, currentColor); outline-offset: 4px; border-radius: 0.25rem; }
@keyframes drape-tab-in { from { opacity: 0; transform: translateX(calc(var(--dir, 0) * var(--tab-distance, 24px))); } }
@media (prefers-reduced-motion: reduce) {
  .drape-slide-tabs__bar { transition: none; }
  .drape-slide-tabs__panel { animation-name: drape-tab-fade; }
  @keyframes drape-tab-fade { from { opacity: 0; } }
}
}
`;

interface SlideTabsProps {
  tabs: { label: string; content: ReactNode }[];
  className?: string;
}

export function SlideTabs({ tabs, className = "" }: SlideTabsProps) {
  const id = useId();
  const [active, setActive] = useState(0);
  const [dir, setDir] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const [bar, setBar] = useState<{ x: number; w: number } | null>(null);

  const pick = (i: number, focus = false) => {
    if (i === active) return;
    setDir(i > active ? 1 : -1);
    setActive(i);
    const el = refs.current[i];
    if (el) {
      setBar({ x: el.offsetLeft, w: el.offsetWidth });
      if (focus) el.focus();
    }
  };

  return (
    <div className={className}>
      <style href="drapeui-slide-tabs" precedence="drapeui">
        {css}
      </style>
      <div role="tablist" className="drape-slide-tabs__list">
        {tabs.map((t, i) => (
          <button
            key={t.label}
            ref={(el) => {
              refs.current[i] = el;
              if (el && i === 0 && !bar) setBar({ x: el.offsetLeft, w: el.offsetWidth });
            }}
            type="button"
            role="tab"
            id={`${id}-tab-${i}`}
            aria-selected={i === active}
            aria-controls={`${id}-panel`}
            tabIndex={i === active ? 0 : -1}
            className="drape-slide-tabs__tab"
            onClick={() => pick(i)}
            onKeyDown={(e) => {
              const n = tabs.length;
              if (e.key === "ArrowRight") pick((active + 1) % n, true);
              else if (e.key === "ArrowLeft") pick((active - 1 + n) % n, true);
              else if (e.key === "Home") pick(0, true);
              else if (e.key === "End") pick(n - 1, true);
              else return;
              e.preventDefault();
            }}
          >
            {t.label}
          </button>
        ))}
        <span
          aria-hidden
          className="drape-slide-tabs__bar"
          style={{ "--x": `${bar?.x ?? 0}px`, "--w": `${bar?.w ?? 0}px` } as React.CSSProperties}
        />
      </div>
      <div
        // A new key restarts the entrance; --dir says which side it comes from.
        key={active}
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-tab-${active}`}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a tab panel takes focus so Tab reaches its text
        tabIndex={0}
        className="drape-slide-tabs__panel"
        style={{ "--dir": dir } as React.CSSProperties}
      >
        {tabs[active].content}
      </div>
    </div>
  );
}
```

```tsx
<SlideTabs tabs={[{ label: "Overview", content: <Overview /> }, { label: "Activity", content: <Activity /> }]} />
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `--tab-distance` | `12px` | `24px` | `40px` |
| panel | `--dui-duration-slow`, ease-out | the same | `--dui-ease-spring` |

## Accessibility

- A real tab list: arrow keys, Home, End, one tab stop, and the panel named by its tab.
- With reduced motion the panel fades in place and the underline jumps.
