---
name: dismiss-list
title: Dismiss list
category: card
summary: Cards that can be dismissed one at a time; the rest glide up to close the gap.
---

# Dismiss list

Dismiss a notification and it slides a little aside and fades. Then its space closes smoothly, and the cards below glide up into place instead of jumping.

## Use it for

- Notifications, suggestions, onboarding tips, anything people clear one by one.
- Not for deleting something important without a way back; pair it with an undo.

## Build it

A client component. Leaving happens in two steps: the card fades and moves aside, then its row's `grid-template-rows` goes from `1fr` to `0fr`, so the height animates to zero without measuring anything. When the row has closed, the item is removed from the list. Focus moves at once to the next card's dismiss button (or the one before, or the list itself), so it's never left on a button that's about to disappear, and the removal is announced.

<!-- source: components/motion/dismiss-list.tsx -->
```tsx
"use client";

import { type ReactNode, useRef, useState } from "react";

/**
 * A list of cards that can be dismissed one at a time, like notifications. The card slides
 * aside and fades, then its space closes smoothly, so the cards below glide up instead of
 * jumping. Focus moves to the next card's button (or the one before), and the removal is
 * announced.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-dismiss { display: grid; }
.drape-dismiss__item {
  display: grid; grid-template-rows: 1fr;
  transition: grid-template-rows var(--dui-duration-slow, 400ms) var(--dui-ease-in-out, ease-in-out) var(--dui-duration-base, 200ms);
}
.drape-dismiss__item > div { min-height: 0; overflow: clip; overflow-clip-margin: 1rem; }
.drape-dismiss__card {
  margin-bottom: var(--dismiss-gap, 0.75rem);
  transition: transform var(--dui-duration-base, 200ms) var(--dui-ease-in, ease-in), opacity var(--dui-duration-base, 200ms) var(--dui-ease-in, ease-in);
}
.drape-dismiss__item[data-leaving] { grid-template-rows: 0fr; }
.drape-dismiss__item[data-leaving] .drape-dismiss__card { transform: translateX(var(--dismiss-distance, 2.5rem)); opacity: 0; }
@media (prefers-reduced-motion: reduce) {
  .drape-dismiss__item, .drape-dismiss__card { transition-duration: 1ms; transition-delay: 0ms; }
}
}
`;

export interface DismissItem {
  id: string;
  /** Short name for the button and the announcement, e.g. "Build finished". */
  label: string;
  content: ReactNode;
}

interface DismissListProps {
  items: DismissItem[];
  onDismiss?: (id: string) => void;
  /** Shown when the list is empty. */
  empty?: ReactNode;
  className?: string;
  cardClassName?: string;
}

export function DismissList({
  items,
  onDismiss,
  empty,
  className = "",
  cardClassName = "",
}: DismissListProps) {
  const [shown, setShown] = useState(items);
  const [leaving, setLeaving] = useState<string[]>([]);
  const [said, setSaid] = useState("");
  const list = useRef<HTMLUListElement>(null);

  const dismiss = (id: string) => {
    const at = shown.findIndex((i) => i.id === id);
    const item = shown[at];
    if (!item) return;
    // Focus moves now, to the card that will take this one's place, so it isn't lost.
    const rest = shown.filter((i) => i.id !== id && !leaving.includes(i.id));
    const next = rest.find((_, k) => shown.indexOf(rest[k]) > at) ?? rest[rest.length - 1];
    const target =
      next && list.current?.querySelector<HTMLButtonElement>(`[data-dismiss="${next.id}"]`);
    (target ?? list.current)?.focus();
    setLeaving((l) => [...l, id]);
    setSaid(`Dismissed ${item.label}`);
    onDismiss?.(id);
  };

  return (
    <div className={className}>
      <style href="drapeui-dismiss-list" precedence="drapeui">
        {css}
      </style>
      <ul ref={list} className="drape-dismiss" tabIndex={-1} aria-label="Notifications">
        {shown.map((item) => (
          <li
            key={item.id}
            className="drape-dismiss__item"
            data-leaving={leaving.includes(item.id) || undefined}
            onTransitionEnd={(e) => {
              if (e.propertyName !== "grid-template-rows" || !leaving.includes(item.id)) return;
              setShown((s) => s.filter((i) => i.id !== item.id));
              setLeaving((l) => l.filter((x) => x !== item.id));
            }}
          >
            <div>
              <div className={`drape-dismiss__card relative ${cardClassName}`}>
                {item.content}
                <button
                  type="button"
                  data-dismiss={item.id}
                  aria-label={`Dismiss ${item.label}`}
                  className="absolute right-3 top-3 grid size-7 place-items-center rounded-full text-muted-foreground hover:bg-muted"
                  onClick={() => dismiss(item.id)}
                >
                  <svg
                    aria-hidden
                    viewBox="0 0 16 16"
                    className="size-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  >
                    <path d="M4 4l8 8M12 4l-8 8" />
                  </svg>
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      {shown.length === 0 && empty}
      <div aria-live="polite" className="sr-only">
        {said}
      </div>
    </div>
  );
}
```

```tsx
<DismissList
  empty={<p>All caught up.</p>}
  onDismiss={(id) => markRead(id)}
  items={notifications.map((n) => ({ id: n.id, label: n.title, content: <Notification {...n} /> }))}
/>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `--dismiss-distance` | `0` (fade only) | `2.5rem` | `4rem` |
| closing | `--dui-duration-slow`, `--dui-ease-in-out` | the default | `--dui-ease-spring` |

## Accessibility

- Each dismiss button is named "Dismiss" plus the card's label; after a dismissal, focus moves to the next one and a live region says "Dismissed New comment".
- With reduced motion the card is gone at once, with no slide or closing.
