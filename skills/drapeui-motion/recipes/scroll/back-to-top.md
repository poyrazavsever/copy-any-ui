---
name: back-to-top
title: Back to top
category: scroll
summary: A round button that appears after a screen of scrolling, its ring filling as the reader goes.
---

# Back to top

Once the reader is a screen down the page, a round button fades up in the corner. The ring around it fills as they read, so it doubles as a progress marker, and a click takes them back to the top.

## Use it for

- Long articles, docs and changelogs.
- Not on short pages, and not next to another floating button in the same corner.

## Build it

A client component for the click. Showing up and the ring are CSS scroll-driven animations on the page's scroll; while it's hidden it's also `visibility: hidden`, so it can't be focused or clicked. Without support it simply stays visible.

<!-- source: components/motion/back-to-top.tsx -->
```tsx
"use client";

/**
 * A round button that appears once the reader is a screen down the page, with a ring that
 * fills as they go, and takes them back to the top. Both the appearing and the ring are
 * CSS scroll-driven animations; where those aren't supported the button simply stays
 * visible with a full ring. While it's hidden it can't be focused or clicked.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-back-to-top { position: fixed; z-index: 40; }
.drape-back-to-top__ring { transform: rotate(-90deg); }
.drape-back-to-top__ring circle:last-child { stroke-dasharray: 1; stroke-dashoffset: 0; }
@keyframes drape-back-to-top-show {
  from { opacity: 0; transform: translateY(12px) scale(0.9); visibility: hidden; }
  to { opacity: 1; transform: none; visibility: visible; }
}
@keyframes drape-back-to-top-fade {
  from { opacity: 0; visibility: hidden; }
  to { opacity: 1; visibility: visible; }
}
@keyframes drape-back-to-top-ring {
  from { stroke-dashoffset: 1; }
  to { stroke-dashoffset: 0; }
}
@supports (animation-timeline: scroll()) {
  .drape-back-to-top {
    animation: drape-back-to-top-show linear both;
    animation-timeline: scroll(root block);
    animation-range: 60vh 100vh;
  }
  .drape-back-to-top__ring circle:last-child {
    animation: drape-back-to-top-ring linear both;
    animation-timeline: scroll(root block);
  }
  @media (prefers-reduced-motion: reduce) {
    .drape-back-to-top { animation-name: drape-back-to-top-fade; }
  }
}
}
`;

interface BackToTopProps {
  className?: string;
  /** Accessible name. */
  label?: string;
}

export function BackToTop({
  className = "bottom-6 right-6",
  label = "Back to top",
}: BackToTopProps) {
  const toTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };
  return (
    <button
      type="button"
      onClick={toTop}
      aria-label={label}
      className={`drape-back-to-top grid size-12 place-items-center rounded-full border bg-background text-foreground shadow-lg ${className}`}
    >
      <style href="drapeui-back-to-top" precedence="drapeui">
        {css}
      </style>
      <svg aria-hidden viewBox="0 0 48 48" className="drape-back-to-top__ring absolute inset-0">
        <circle cx="24" cy="24" r="22" fill="none" stroke="var(--border)" strokeWidth="2" />
        <circle
          cx="24"
          cy="24"
          r="22"
          fill="none"
          stroke="var(--primary)"
          strokeWidth="2"
          strokeLinecap="round"
          pathLength={1}
        />
      </svg>
      <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor">
        <path
          d="M12 19V5M5 12l7-7 7 7"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| Appears after | `100vh` | `60vh–100vh` | `40vh–80vh` |
| Ring | `--border` track | `--primary` | `--primary`, thicker |

## Accessibility

- It has an accessible name, "Back to top" by default.
- With reduced motion it fades without moving and scrolls back instantly.

Tested in Chromium, Firefox and WebKit; see the [scroll guide](../../../../guides/scroll.md#back-to-top).
