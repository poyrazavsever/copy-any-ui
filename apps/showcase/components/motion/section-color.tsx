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
