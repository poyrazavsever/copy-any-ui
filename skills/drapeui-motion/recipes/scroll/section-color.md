---
name: section-color
title: Section colour
category: scroll
summary: The page's background and text colours change as each section reaches the middle of the screen.
---

# Section colour

Each section names a colour pair from the theme. As a section reaches the middle of the screen, the page's background and text colours blend into that pair, so the page seems to change mood as you read.

## Use it for

- Long storytelling pages with three to five distinct chapters, or a landing page with one loud section.
- Not for dashboards or docs, and never with colour pairs outside the theme.

## Build it

A client component. An `IntersectionObserver` on a line across the middle of the screen sets two CSS variables on the wrapper; CSS transitions the colours. Each section names its pair, such as `["var(--primary)", "var(--primary-foreground)"]`, so text always meets contrast.

<!-- source: components/motion/section-color.tsx -->
```tsx
"use client";

import { type ReactNode, useEffect, useRef } from "react";

/**
 * Sections that change the page's colour as each one reaches the middle of the screen.
 * Each section names a theme colour pair (background + text), so contrast always holds.
 * The wrapper's colours transition; the sections themselves stay transparent.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-section-color {
  background-color: var(--section-bg, var(--background));
  color: var(--section-fg, var(--foreground));
  transition:
    background-color var(--dui-duration-slow, 400ms) var(--dui-ease-in-out, ease-in-out),
    color var(--dui-duration-slow, 400ms) var(--dui-ease-in-out, ease-in-out);
}
@media (prefers-reduced-motion: reduce) {
  .drape-section-color { transition-duration: 1ms; }
}
}
`;

export interface ColorSection {
  id: string;
  /** Theme colour pair, e.g. ["var(--primary)", "var(--primary-foreground)"]. */
  colors: [string, string];
  children: ReactNode;
}

export function SectionColor({
  sections,
  className = "",
}: {
  sections: ColorSection[];
  className?: string;
}) {
  const wrapper = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const w = wrapper.current;
    if (!w) return;
    const apply = (id: string) => {
      const s = sections.find((x) => x.id === id);
      if (!s) return;
      w.style.setProperty("--section-bg", s.colors[0]);
      w.style.setProperty("--section-fg", s.colors[1]);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) apply((e.target as HTMLElement).dataset.section ?? "");
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    for (const el of w.querySelectorAll("[data-section]")) observer.observe(el);
    return () => observer.disconnect();
  }, [sections]);

  return (
    <div ref={wrapper} className={`drape-section-color ${className}`}>
      <style href="drapeui-section-color" precedence="drapeui">
        {css}
      </style>
      {sections.map((s) => (
        <section key={s.id} data-section={s.id}>
          {s.children}
        </section>
      ))}
    </div>
  );
}
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| Transition | `--dui-duration-slow` | `--dui-duration-slow` | `--dui-duration-base` |
| Colour changes per page | 1–2 | 2–3 | 3–4 |

## Accessibility

- With reduced motion the colours switch without a blend.
- Only theme pairs (background with foreground, primary with primary-foreground), so every section passes contrast in both modes.

Tested in Chromium, Firefox and WebKit; see the [scroll guide](../../../../guides/scroll.md#section-colour).
