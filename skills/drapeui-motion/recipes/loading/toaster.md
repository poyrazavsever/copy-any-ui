---
name: toaster
title: Toaster
category: loading
summary: Short messages that slide up in the corner, wait while you read them, and leave on their own.
---

# Toaster

"Changes saved." "Invoice deleted. Undo." A short message slides up in the corner, stacks with the others, and leaves after a few seconds. Rest the pointer on it, or tab into it, and it waits.

## Use it for

- Confirming something that happened away from where the person is looking, or that has an Undo.
- Not for errors that need a decision (use a dialog or an inline message), and not for anything the person must not miss.

## Build it

A client hook and component: `const toaster = useToaster()`, then `toaster.show({ message, action })` anywhere and `<Toaster {...toaster} />` once. Each message slides in with the spring easing; when one leaves, its slot closes with `grid-template-rows`, so the ones above glide down. The countdown pauses on hover and focus. In the lab the message left after four seconds, waited through five seconds of hover, left after the pointer did, and Undo worked. Four at most are kept.

<!-- source: components/motion/toaster.tsx -->
```tsx
"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Small messages that slide up from the bottom corner, stack, and leave on their own after a
 * few seconds: "Saved", "Invite sent", "Couldn't upload". The countdown pauses while the
 * pointer is over a message or focus is inside it, so nobody loses one they're reading. When
 * one leaves, the ones above glide down to close the gap. Messages are announced politely;
 * an action (Undo) is a real button. With reduced motion they fade in and out in place.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-toaster { position: fixed; right: 1rem; bottom: 1rem; z-index: 80; display: grid; gap: 0; width: min(22rem, calc(100vw - 2rem));
  pointer-events: none; }
.drape-toast-slot { display: grid; grid-template-rows: 1fr; transition: grid-template-rows var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out); }
.drape-toast-slot[data-leaving] { grid-template-rows: 0fr; }
.drape-toast-slot > div { min-height: 0; overflow: hidden; }
.drape-toast { pointer-events: auto; display: flex; align-items: center; gap: 0.75rem; margin-top: 0.5rem;
  padding: 0.75rem 0.9rem; border-radius: calc(var(--radius, 0.5rem) * 1.25); border: 1px solid var(--border, #e5e5e5);
  background: var(--popover, #fff); color: var(--popover-foreground, #000); font-size: 0.875rem;
  box-shadow: 0 10px 30px -12px rgb(0 0 0 / 0.3);
  animation: drape-toast-in var(--dui-duration-slow, 300ms) var(--dui-ease-spring, var(--dui-ease-out, ease-out)) both; }
.drape-toast-slot[data-leaving] .drape-toast { animation: drape-toast-out var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out) both; }
.drape-toast[data-tone="error"] { border-color: color-mix(in oklab, var(--destructive, red) 40%, transparent); }
.drape-toast__action { all: unset; cursor: pointer; margin-left: auto; font-weight: 600; padding: 0.15rem 0.4rem; border-radius: 0.3rem; }
.drape-toast__action:focus-visible { outline: 2px solid var(--ring, currentColor); }
@keyframes drape-toast-in { from { opacity: 0; transform: translateY(16px) scale(0.97); } }
@keyframes drape-toast-out { to { opacity: 0; transform: translateX(24px); } }
@media (prefers-reduced-motion: reduce) {
  .drape-toast-slot { transition: none; }
  @keyframes drape-toast-in { from { opacity: 0; } }
  @keyframes drape-toast-out { to { opacity: 0; } }
}
}
`;

export interface Toast {
  id: number;
  message: string;
  tone?: "default" | "error";
  action?: { label: string; onClick: () => void };
}

type Item = Toast & { leaving?: boolean };

/**
 * The toaster's state: `const toaster = useToaster()`, then `toaster.show({ message })`
 * anywhere, and `<Toaster {...toaster} />` once.
 */
export function useToaster() {
  const [toasts, setToasts] = useState<Item[]>([]);
  const next = useRef(1);

  const dismiss = useCallback((id: number) => {
    setToasts((all) => all.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
    setTimeout(() => setToasts((all) => all.filter((t) => t.id !== id)), 260);
  }, []);

  const show = useCallback((t: Omit<Toast, "id">) => {
    const id = next.current++;
    // Keep the stack short: four at most.
    setToasts((all) => [...all.slice(-3), { ...t, id }]);
    return id;
  }, []);

  return { toasts, show, dismiss };
}

interface ToasterProps {
  toasts: Item[];
  dismiss: (id: number) => void;
  /** How long a toast stays, in ms, while nobody is reading it. */
  duration?: number;
}

export function Toaster({ toasts, dismiss, duration = 4000 }: ToasterProps) {
  return (
    <section aria-label="Notifications" className="drape-toaster">
      <style href="drapeui-toaster" precedence="drapeui">
        {css}
      </style>
      <ol aria-live="polite" className="contents">
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} duration={duration} onDone={dismiss} />
        ))}
      </ol>
    </section>
  );
}

function ToastItem({
  toast,
  duration,
  onDone,
}: {
  toast: Item;
  duration: number;
  onDone: (id: number) => void;
}) {
  const [paused, setPaused] = useState(false);
  const left = useRef(duration);
  const started = useRef(0);

  useEffect(() => {
    if (paused || toast.leaving) return;
    started.current = performance.now();
    const t = setTimeout(() => onDone(toast.id), left.current);
    return () => {
      clearTimeout(t);
      left.current -= performance.now() - started.current;
    };
  }, [paused, toast.leaving, toast.id, onDone]);

  return (
    <li
      className="drape-toast-slot"
      data-leaving={toast.leaving ? "" : undefined}
      data-toast=""
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div>
        <div
          className="drape-toast"
          data-tone={toast.tone ?? "default"}
          role={toast.tone === "error" ? "alert" : undefined}
        >
          <span>{toast.message}</span>
          {toast.action && (
            <button
              type="button"
              className="drape-toast__action"
              onClick={() => {
                toast.action?.onClick();
                onDone(toast.id);
              }}
            >
              {toast.action.label}
            </button>
          )}
        </div>
      </div>
    </li>
  );
}
```

```tsx
const toaster = useToaster();
toaster.show({ message: "Invoice deleted", action: { label: "Undo", onClick: restore } });
<Toaster {...toaster} duration={5000} />
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `duration` (ms) | `6000` | `4000` | `4000` |
| entrance | fade and rise | rise with ease-out | `--dui-ease-spring`, slight scale |

## Accessibility

- Messages are in a polite live region; errors get `role="alert"`.
- The countdown pauses while the pointer or focus is inside, so nobody loses a message they're reading.
- An action is a real button. Don't put the only way to do something in a toast that disappears.
- With reduced motion they fade in and out in place.
