---
name: swipe-deck
title: Swipe deck
category: card
summary: A stack of cards sorted one at a time by dragging, with buttons and arrow keys that do the same.
---

# Swipe deck

The cards behind peek out above the top one, each a little smaller. The top card follows your finger or mouse sideways and tilts as it goes, with a stamp that says which way it's heading, and as it goes the card behind moves forward and grows into its place. Let go past a third of its width, or flick it, and it flies off; let go short of that and it springs back. The next card rises from the stack behind it.

## Use it for

- Sorting a few items quickly: picking favourites, triaging, onboarding choices.
- Not for anything people need to compare side by side, and not as the only way to reach the items.

## Build it

A client component. Pointer events drag the top card (`touch-action: pan-y`, so vertical scrolling still works on phones). On release, the distance and speed decide: past a third of the card, or a flick of at least 80px faster than 0.6px/ms, it flies off with the exit easing; otherwise it springs back with `--dui-ease-spring`. Two buttons under the deck and the arrow keys do the same as a swipe, so it works without a pointer. Each decision is announced in a live region, and when the last card goes, focus moves to Start over instead of falling to the page.

<!-- source: components/motion/swipe-deck.tsx -->
```tsx
"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";

/**
 * A stack of cards you sort one at a time: drag the top card sideways and it tilts with
 * your finger, then flies off if you let go past the threshold (or flick it), or springs
 * back if you don't. The cards behind peek out above it, and as you drag, the next one
 * moves forward and grows into place, ready to take over. The two buttons under the deck, and the arrow keys, do the same, so it
 * works without a pointer, and each decision is announced.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-swipe { display: grid; justify-items: center; gap: 1rem; }
.drape-swipe__stack { display: grid; width: 100%; max-width: var(--swipe-width, 20rem); padding-top: calc(var(--swipe-peek, 22px) * 3); }
.drape-swipe__card {
  grid-area: 1 / 1;
  touch-action: pan-y;
  user-select: none;
  /* Cards behind sit higher and smaller, peeking out over the top; dragging the top card
     (--pull from 0 to 1) moves each of them one step forward. */
  --d: max(0, calc(var(--depth) - var(--pull, 0)));
  transform: translateY(calc(var(--d) * var(--swipe-peek, 22px) * -1)) scale(calc(1 - var(--d) * 0.06));
  filter: brightness(calc(1 - var(--d) * 0.06));
  transition: transform calc(var(--dui-duration-slow, 400ms) * 1.1) var(--dui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1)),
    filter calc(var(--dui-duration-slow, 400ms) * 1.1) var(--dui-ease-out, ease-out),
    opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out);
}
.drape-swipe__card[data-top] { cursor: grab; }
.drape-swipe__card[data-dragging] { cursor: grabbing; transition: none;
  transform: translateX(var(--dx)) rotate(calc(var(--dx) / 18 * 1deg)); }
.drape-swipe__card[data-gone] { pointer-events: none; opacity: 0;
  transform: translateX(var(--fly)) rotate(calc(var(--fly) / 18 * 1deg));
  transition: transform calc(var(--dui-duration-slow, 400ms) * 1.1) var(--dui-ease-out, ease-out),
    opacity calc(var(--dui-duration-slow, 400ms) * 1.1) var(--dui-ease-in, ease-in); }
.drape-swipe__card[data-depth-hidden] { opacity: 0; }
.drape-swipe__stamp { position: absolute; top: 1rem; padding: 0.15rem 0.6rem; border: 2px solid; border-radius: 0.4rem;
  font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; opacity: var(--stamp, 0); pointer-events: none; }
@media (prefers-reduced-motion: reduce) {
  .drape-swipe__card, .drape-swipe__card[data-gone] { transition: opacity 150ms; }
  .drape-swipe__card[data-gone] { transform: none; }
}
}
`;

export interface SwipeCard {
  id: string;
  /** Read out when the card is decided, e.g. "Harbor". */
  label: string;
  content: ReactNode;
}

interface SwipeDeckProps {
  cards: SwipeCard[];
  onDecide?: (id: string, choice: "left" | "right") => void;
  /** Button and announcement words for each side. */
  left?: string;
  right?: string;
  className?: string;
}

export function SwipeDeck({
  cards,
  onDecide,
  left = "Skip",
  right = "Keep",
  className = "",
}: SwipeDeckProps) {
  const [index, setIndex] = useState(0);
  const [gone, setGone] = useState<Record<string, number>>({});
  const [drag, setDrag] = useState<{ id: string; dx: number; width: number } | null>(null);
  const [said, setSaid] = useState("");
  const start = useRef<{ x: number; t: number; width: number } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const again = useRef<HTMLButtonElement>(null);
  const first = useRef<HTMLButtonElement>(null);
  const moved = useRef(false);

  // The buttons disappear with the last card: keep focus on the deck, not on the page body.
  const empty = index >= cards.length;
  useEffect(() => {
    if (!moved.current) return;
    const focused = document.activeElement;
    if (focused && focused !== document.body) return;
    (empty ? again : first).current?.focus();
  }, [empty]);

  const decide = (choice: "left" | "right") => {
    const card = cards[index];
    if (!card) return;
    const fly = (choice === "right" ? 1 : -1) * Math.max(innerWidth * 0.7, 480);
    setGone((g) => ({ ...g, [card.id]: fly }));
    moved.current = true;
    setIndex((i) => i + 1);
    setSaid(`${choice === "right" ? right : left}: ${card.label}`);
    onDecide?.(card.id, choice);
  };

  const restart = () => {
    setGone({});
    setIndex(0);
    setSaid("");
  };

  // Arrow keys decide while focus is anywhere in the deck.
  const keys = useRef(decide);
  keys.current = decide;
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") keys.current("left");
      if (e.key === "ArrowRight") keys.current("right");
    };
    el.addEventListener("keydown", onKey);
    return () => el.removeEventListener("keydown", onKey);
  }, []);

  const top = cards[index];
  return (
    <div ref={root} className={`drape-swipe ${className}`}>
      <style href="drapeui-swipe-deck" precedence="drapeui">
        {css}
      </style>
      <div
        className="drape-swipe__stack"
        style={
          {
            "--pull": drag ? Math.min(1, Math.abs(drag.dx) / (drag.width / 3)) : 0,
          } as CSSProperties
        }
      >
        {cards.map((card, i) => {
          const depth = i - index;
          const isTop = depth === 0;
          const dragging = drag?.id === card.id;
          const dx = dragging ? drag.dx : 0;
          return (
            <div
              key={card.id}
              aria-hidden={!isTop}
              className="drape-swipe__card relative"
              data-top={isTop || undefined}
              data-dragging={dragging || undefined}
              data-gone={card.id in gone || undefined}
              data-depth-hidden={depth > 3 || undefined}
              style={
                {
                  zIndex: cards.length - i,
                  "--depth": Math.max(0, Math.min(depth, 3)),
                  "--dx": `${dx}px`,
                  "--fly": `${gone[card.id] ?? 0}px`,
                  "--stamp": Math.min(1, Math.abs(dx) / 90),
                } as CSSProperties
              }
              onPointerDown={(e) => {
                if (!isTop) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                start.current = {
                  x: e.clientX,
                  t: performance.now(),
                  width: e.currentTarget.offsetWidth,
                };
                setDrag({ id: card.id, dx: 0, width: e.currentTarget.offsetWidth });
              }}
              onPointerMove={(e) => {
                if (!start.current || !dragging) return;
                setDrag({
                  id: card.id,
                  dx: e.clientX - start.current.x,
                  width: start.current.width,
                });
              }}
              onPointerUp={(e) => {
                const s = start.current;
                start.current = null;
                if (!s || !dragging) return;
                const dx = e.clientX - s.x;
                const speed = Math.abs(dx) / Math.max(1, performance.now() - s.t);
                setDrag(null);
                // Past a third of the card, or a quick flick of at least 80px, decides; anything less springs back.
                if (Math.abs(dx) > s.width / 3 || (speed > 0.6 && Math.abs(dx) > 80))
                  decide(dx > 0 ? "right" : "left");
              }}
              onPointerCancel={() => {
                start.current = null;
                setDrag(null);
              }}
            >
              {card.content}
              {dragging && dx !== 0 && (
                <span
                  aria-hidden
                  className="drape-swipe__stamp"
                  style={
                    dx > 0
                      ? { left: "1rem", color: "var(--chart-2, green)" }
                      : { right: "1rem", color: "var(--destructive, red)" }
                  }
                >
                  {dx > 0 ? right : left}
                </span>
              )}
            </div>
          );
        })}
      </div>
      {top ? (
        <div className="flex gap-3">
          <button
            ref={first}
            type="button"
            className="drape-swipe__button rounded-full border px-5 py-2"
            onClick={() => decide("left")}
          >
            {left}
          </button>
          <button
            type="button"
            className="drape-swipe__button rounded-full border px-5 py-2"
            onClick={() => decide("right")}
          >
            {right}
          </button>
        </div>
      ) : (
        <button
          ref={again}
          type="button"
          className="rounded-full border px-5 py-2"
          onClick={restart}
        >
          Start over
        </button>
      )}
      <div aria-live="polite" className="sr-only">
        {said}
      </div>
    </div>
  );
}
```

```tsx
<SwipeDeck
  left="Skip"
  right="Keep"
  onDecide={(id, choice) => save(id, choice)}
  cards={projects.map((p) => ({ id: p.id, label: p.name, content: <ProjectCard {...p} /> }))}
/>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| tilt while dragging | `dx / 30` degrees | `dx / 18` | `dx / 12` |
| `--swipe-peek` | `14px` | `22px` | `28px` |

- **Timing:** the spring back and the next card rising use 1.1 × `--dui-duration-slow` with `--dui-ease-spring`.
- **Threshold:** a third of the card is easy to reach with a thumb and hard to hit by accident; lower it for big cards on desktop.

## Accessibility

- Only the top card is in the accessibility tree; the cards behind are `aria-hidden`.
- The buttons and arrow keys decide without dragging; each decision is announced, e.g. "Keep: Harbor".
- With reduced motion the cards fade instead of flying.
