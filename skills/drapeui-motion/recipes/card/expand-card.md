---
name: expand-card
title: Expand card
category: card
summary: A card that grows from its place on the page into a larger view, and shrinks back when closed.
---

# Expand card

Click a card and it grows out of its own spot into a larger panel in the middle of the screen, over a dimmed page. Once it has room, its full content fades in. Close it and the content fades, then the panel shrinks back into the card it came from.

## Use it for

- Project, photo and product grids where people look at one item more closely without leaving the page.
- Not for content people link to or share: a modal has no address. Use a page, with the same motion as a page transition.
- Not for forms or long flows.

## Build it

A client component around a native `<dialog>`, so focus moves in, the page behind is inert, and Escape closes it. Opening measures the card and the panel, then slides the panel from the card's spot to its own while a `clip-path` opens from the card's size to the panel's, with the Web Animations API. Nothing is scaled, so the picture and words never stretch, and a copy of the card on top fades out in the first half, so the card turns into the panel. The first version scaled an empty panel and faded the words in afterwards: for a moment the card went completely white, growing and shrinking. Closing runs the same in reverse; Escape and backdrop clicks are caught so they animate instead of vanishing. Focus returns to the card, which is shown again first, because a hidden element can't take focus.

<!-- source: components/motion/expand-card.tsx -->
```tsx
"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

/**
 * A card that opens into a larger view of itself: the panel grows out of the card's own
 * place on the page, like a window opening wider, and closing shrinks it back into the card.
 * The panel is never stretched: it slides from the card's spot while a clip opens from the
 * card's size to its own, so its picture and words show, unstretched, the whole way. It's a real modal dialog: focus moves in, Escape and the backdrop close
 * it, and focus returns to the card. With reduced motion it simply fades.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
  .drape-expand-card { display: block; }
  .drape-expand-panel { position: relative; }
  .drape-expand-close { position: absolute; }
  .drape-expand-ghost { position: absolute; }
}
/* The button's own look is reset in the base layer, so classes you pass (border, background) still win. */
@layer base {
  .drape-expand-card { appearance: none; margin: 0; padding: 0; border: 0; background: none; font: inherit; color: inherit;
    text-align: inherit; border-radius: var(--expand-radius, 1rem); }
}
/* A block button still shrinks to its content; make it fill its place like a card. */
.drape-expand-card { width: 100%; cursor: pointer; }
.drape-expand-card:focus-visible { outline: 2px solid var(--ring, currentColor); outline-offset: 3px; }
.drape-expand-card[data-open] { visibility: hidden; }
.drape-expand-dialog {
  margin: auto; padding: 0; border: 0; background: transparent; color: inherit;
  width: min(42rem, calc(100vw - 2rem)); max-height: calc(100dvh - 2rem); overflow: visible;
}
.drape-expand-dialog::backdrop { background: color-mix(in oklab, var(--foreground, #000) 40%, transparent); opacity: 0;
  transition: opacity var(--dui-duration-slow, 400ms) var(--dui-ease-out, ease-out); }
.drape-expand-dialog[data-shown]::backdrop { opacity: 1; }
.drape-expand-panel {
  overflow: auto; max-height: calc(100dvh - 2rem);
  border-radius: var(--expand-radius, 1rem); background: var(--card, Canvas); color: var(--card-foreground, CanvasText);
}
.drape-expand-close { top: 0.75rem; right: 0.75rem; border: 0; border-radius: 999px; padding: 0.3rem 0.8rem;
  font: inherit; font-size: 0.875rem; cursor: pointer; background: color-mix(in oklab, var(--background, Canvas) 85%, transparent); color: inherit; }
.drape-expand-close:focus-visible { outline: 2px solid var(--ring, currentColor); outline-offset: 2px; }
.drape-expand-ghost { top: 0; left: 0; z-index: 1; pointer-events: none; opacity: 0;
  background: var(--card, Canvas); overflow: hidden; }
.drape-expand-close { opacity: 0; transition: opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out); }
.drape-expand-dialog[data-shown] .drape-expand-close { opacity: 1; transition-delay: calc(var(--dui-duration-slow, 400ms) * 0.6); }
`;

interface ExpandCardProps {
  /** What the card shows on the page. */
  preview: ReactNode;
  /** What the open view shows. Give it a heading; it names the dialog. */
  detail: ReactNode;
  /** The card's accessible name, e.g. "Open Harbor". */
  label: string;
  className?: string;
  panelClassName?: string;
}

export function ExpandCard({
  preview,
  detail,
  label,
  className = "",
  panelClassName = "",
}: ExpandCardProps) {
  const card = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const ghost = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);
  const closing = useRef(false);

  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const timing = (name: string, fallback: number) => {
    const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return v ? Number.parseFloat(v) : fallback;
  };

  /** Where the panel starts: moved onto the card and clipped to the card's size, not scaled. */
  const frames = () => {
    const a = card.current?.getBoundingClientRect();
    const b = panel.current?.getBoundingClientRect();
    if (!a || !b || !card.current) return null;
    const round = getComputedStyle(card.current).borderTopLeftRadius;
    const end = getComputedStyle(panel.current as Element).borderTopLeftRadius;
    return [
      {
        transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)`,
        clipPath: `inset(0 ${Math.max(0, b.width - a.width)}px ${Math.max(0, b.height - a.height)}px 0 round ${round})`,
      },
      { transform: "translate(0, 0)", clipPath: `inset(0 0 0 0 round ${end})` },
    ];
  };

  /** A copy of the card on top of the panel: it fades as the panel opens, so the card turns into the panel instead of jumping. */
  const crossfade = (opening: boolean, duration: number) => {
    const g = ghost.current;
    const a = card.current?.getBoundingClientRect();
    if (!g || !a) return;
    for (const old of g.getAnimations()) old.cancel();
    g.style.width = `${a.width}px`;
    g.style.height = `${a.height}px`;
    const fade = opening ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 0 }, { opacity: 1 }];
    g.animate(fade, {
      duration: duration * 0.45,
      delay: opening ? 0 : duration * 0.55,
      easing: "ease-out",
      fill: "both",
    });
  };

  const show = () => {
    dialog.current?.showModal();
    setOpen(true);
    const p = panel.current;
    if (!p) return;
    const duration = timing("--dui-duration-slow", 400) * 1.1;
    const easing =
      getComputedStyle(document.documentElement).getPropertyValue("--dui-ease-in-out").trim() ||
      "cubic-bezier(0.65, 0, 0.35, 1)";
    if (reduced()) p.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150 });
    else {
      const f = frames();
      if (f) p.animate(f, { duration, easing });
      crossfade(true, duration);
    }
    requestAnimationFrame(() => setShown(true));
  };

  const hide = () => {
    const p = panel.current;
    if (!p || closing.current) return;
    closing.current = true;
    setShown(false);
    const duration = timing("--dui-duration-slow", 400) * 0.9;
    const easing =
      getComputedStyle(document.documentElement).getPropertyValue("--dui-ease-in-out").trim() ||
      "cubic-bezier(0.65, 0, 0.35, 1)";
    const f = reduced() ? null : frames();
    if (f) crossfade(false, duration);
    // The panel closes back into the card's window and lands on its spot.
    const anim = f
      ? p.animate([f[1], f[0]], { duration, easing, fill: "forwards" })
      : p.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: "forwards" });
    anim.finished.then(() => {
      anim.cancel();
      dialog.current?.close();
      // Show the card again before focusing it: a hidden element can't take focus.
      flushSync(() => setOpen(false));
      closing.current = false;
      card.current?.focus();
    });
  };

  // Escape: run the closing animation instead of vanishing.
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    const onCancel = (e: Event) => {
      e.preventDefault();
      hide();
    };
    d.addEventListener("cancel", onCancel);
    return () => d.removeEventListener("cancel", onCancel);
  });

  return (
    <>
      <style href="drapeui-expand-card" precedence="drapeui">
        {css}
      </style>
      <button
        ref={card}
        type="button"
        aria-label={label}
        aria-haspopup="dialog"
        className={`drape-expand-card ${className}`}
        data-open={open || undefined}
        onClick={show}
      >
        {preview}
      </button>
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: Escape closes it through the dialog's cancel event. */}
      <dialog
        ref={dialog}
        className="drape-expand-dialog"
        data-shown={shown || undefined}
        aria-label={label.replace(/^Open\s+/i, "")}
        // A click on the backdrop lands on the dialog itself, outside the panel.
        onClick={(e) => {
          if (e.target === dialog.current) hide();
        }}
      >
        <div ref={panel} className={`drape-expand-panel ${panelClassName}`}>
          <div ref={ghost} aria-hidden className="drape-expand-ghost">
            {preview}
          </div>
          <div className="drape-expand-content">
            {detail}
            <button type="button" className="drape-expand-close" onClick={hide}>
              Close
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
```

```tsx
<ExpandCard
  label="Open Harbor"
  className="overflow-hidden rounded-xl border bg-card text-left"
  preview={<><img src="/harbor.jpg" alt="" /><span>Harbor</span></>}
  detail={<><img src="/harbor.jpg" alt="" /><h2>Harbor</h2><p>A calm interface for money.</p></>}
/>
```

The button's default look is reset in the `base` cascade layer, so the classes you pass (border, background) win. A block-level `<button>` still shrinks to its content, so the component sets `width: 100%`; the first version of this recipe forgot that, and the cards came out 112px wide in a 272px column.

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| open | 1.1 × `--dui-duration-slow`, `--dui-ease-in-out` | the default | `--dui-ease-spring` |
| backdrop | `40%` of the foreground | the default | a blur as well |

- **Timing:** opening takes 1.1 × `--dui-duration-slow` and closing 0.9 ×, so it leaves a little faster than it arrives.
- **Shape:** the clip's corners go from the card's radius to the panel's, so they stay round the whole way.

## Accessibility

- It's a modal dialog named by `label` without "Open"; focus moves to its first control (the Close button) and back to the card on close, in all three browsers.
- Escape, the backdrop and the Close button all close it.
- With reduced motion the panel fades in and out in 150ms, without growing.
