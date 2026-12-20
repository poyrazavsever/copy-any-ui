"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

/**
 * A story told in steps: the text scrolls while one visual stays pinned beside it and
 * changes as each step reaches the middle of the screen. Below 768px, and with reduced
 * motion, each step simply shows its own visual inline; nothing is pinned.
 */
const css = `
.drape-sticky-story__visual > [data-step] {
  transition: opacity var(--dui-duration-slow, 400ms) var(--dui-ease-out, ease-out);
}
.drape-sticky-story__visual > [data-step]:not([data-active]) { opacity: 0; }
.drape-sticky-story__step { transition: opacity var(--dui-duration-base, 200ms) ease-out; }
.drape-sticky-story__step:not([data-active]) { opacity: 0.35; }
.drape-sticky-story__inline { display: none; }
@media (max-width: 767px), (prefers-reduced-motion: reduce) {
  .drape-sticky-story__visual { display: none; }
  .drape-sticky-story__inline { display: block; }
  .drape-sticky-story__step:not([data-active]) { opacity: 1; }
  .drape-sticky-story__step { min-height: 0 !important; }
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
      <style href="drapeui-sticky-story" precedence="drapeui">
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
            className="drape-sticky-story__step flex min-h-[70vh] flex-col justify-center gap-3 py-8"
          >
            <h3 className="font-heading text-2xl font-semibold">{step.title}</h3>
            <div className="text-muted-foreground">{step.body}</div>
            <div className="drape-sticky-story__inline mt-4">{step.visual}</div>
          </div>
        ))}
      </div>
      <div className="drape-sticky-story__visual sticky top-[15vh] grid h-[70vh] place-items-center">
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
