---
name: icon-tabs
title: Icon tabs
category: button
summary: A row of icon buttons where the chosen one widens to show its name in its own colour.
---

# Icon tabs

A row of icon buttons where the chosen one widens to show its name and takes on its colour, while the others shrink back to icons. The labels are there when they matter and out of the way when they don't.

## Use it for

- Compact tab bars and toolbars with three to five sections.
- Not when people need to read every label to choose; use normal tabs then.

## Build it

Each label sits in a grid whose column goes from `0fr` to `1fr`, which animates the width smoothly without measuring. It's a real `tablist`: the chosen tab has `aria-selected`, every tab keeps its name for screen readers, and the arrow keys move between them with a roving `tabIndex`.

<!-- source: components/motion/icon-tabs.tsx -->
```tsx
"use client";

import { type ReactNode, useState } from "react";

/**
 * A row of icon buttons where the chosen one widens to show its name and takes on its
 * colour, while the others shrink back to icons. Good for compact tab bars and toolbars:
 * the labels are there when they matter and out of the way when they don't. Each button
 * keeps its name for screen readers either way. Arrow keys move between them.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-icon-tabs { display: inline-flex; gap: 0.4rem; padding: 0.3rem; border-radius: 9999px; background: var(--muted); }
.drape-icon-tab { display: inline-flex; align-items: center; height: 2.4rem; padding: 0 0.7rem; border-radius: 9999px; border: 0; cursor: pointer;
  background: transparent; color: var(--muted-foreground);
  transition: background var(--dui-duration-base, 200ms), color var(--dui-duration-base, 200ms), box-shadow var(--dui-duration-base, 200ms); }
.drape-icon-tab svg { width: 1.1rem; height: 1.1rem; flex: none; }
.drape-icon-tab > span { display: grid; grid-template-columns: 0fr; transition: grid-template-columns var(--dui-duration-slow, 320ms) var(--dui-ease-spring, var(--dui-ease-out, ease-out)); }
.drape-icon-tab > span > span { overflow: clip; white-space: nowrap; font-size: 0.875rem; font-weight: 600; padding-left: 0; transition: padding var(--dui-duration-slow, 320ms) var(--dui-ease-out, ease-out), opacity var(--dui-duration-base, 200ms); opacity: 0; }
.drape-icon-tab[aria-selected="true"] { background: var(--background); color: var(--tab-color, var(--foreground)); box-shadow: 0 1px 3px rgb(0 0 0 / 0.08); }
.drape-icon-tab[aria-selected="true"] > span { grid-template-columns: 1fr; }
.drape-icon-tab[aria-selected="true"] > span > span { padding-left: 0.45rem; opacity: 1; }
@media (hover: hover) { .drape-icon-tab:not([aria-selected="true"]):hover { color: var(--foreground); } }
.drape-icon-tab:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .drape-icon-tab > span, .drape-icon-tab > span > span { transition: opacity var(--dui-duration-base, 200ms); } }
}
`;

export interface IconTab {
  id: string;
  label: string;
  icon: ReactNode;
  /** The colour it takes on when chosen. */
  color?: string;
}

export function IconTabs({
  tabs,
  label,
  onChange,
}: {
  tabs: IconTab[];
  label: string;
  onChange?: (id: string) => void;
}) {
  const [active, setActive] = useState(tabs[0]?.id);
  const choose = (id: string) => {
    setActive(id);
    onChange?.(id);
  };
  return (
    <div
      role="tablist"
      aria-label={label}
      className="drape-icon-tabs"
      onKeyDown={(e) => {
        const i = tabs.findIndex((t) => t.id === active);
        const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!step) return;
        const next = tabs[(i + step + tabs.length) % tabs.length];
        choose(next.id);
        (e.currentTarget.querySelector(`[data-id="${next.id}"]`) as HTMLElement | null)?.focus();
      }}
    >
      <style href="drapeui-icon-tabs" precedence="drapeui">
        {css}
      </style>
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          data-id={t.id}
          aria-selected={t.id === active}
          aria-label={t.label}
          tabIndex={t.id === active ? 0 : -1}
          className="drape-icon-tab"
          style={t.color ? ({ "--tab-color": t.color } as React.CSSProperties) : undefined}
          onClick={() => choose(t.id)}
        >
          {t.icon}
          <span aria-hidden>
            <span>{t.label}</span>
          </span>
        </button>
      ))}
    </div>
  );
}
```

```tsx
<IconTabs
  label="Sections"
  tabs={[
    { id: "inbox", label: "Inbox", icon: <Inbox />, color: "oklch(0.55 0.2 255)" },
    { id: "alerts", label: "Alerts", icon: <Bell /> },
  ]}
/>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| Widen | `--dui-duration-slow`, ease-out | same | same, spring |

- The row's own width changes as a label opens; give it room so nothing next to it shifts.

## Accessibility

- Full tab keyboard support with arrow keys.
- With reduced motion the label fades in without widening.
