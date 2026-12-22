---
name: field-error
title: Field error
category: loading
summary: A field that gives one short shake and slides its message open underneath, tied to the input for screen readers.
---

# Field error

Press submit with a wrong value: the field gives one short shake, its border turns the error colour, and the message slides open under it, moving what follows down smoothly. Fix the value and the message closes.

## Use it for

- Validation on submit, and for the field you can't move on from.
- One shake only, on submit; not while someone is still typing.

## Build it

A client component that wraps the input and hands it `id`, `aria-invalid` and `aria-describedby`, so screen readers read the message with the field. The shake is a 360ms keyframe on the wrapper that replays on each new error or attempt; the message opens with `grid-template-rows` 0fr → 1fr. In the lab the button below moved 20px over 5 frames instead of one jump, the message was read as the field's description, and it closed when the address was fixed.

<!-- source: components/motion/field-error.tsx -->
```tsx
"use client";

import { type ReactNode, useEffect, useId, useRef } from "react";

/**
 * A form field that says "not quite" clearly: when it gets an error, the field gives one
 * short shake, its border turns the error colour, and the message slides open underneath,
 * pushing what follows down smoothly instead of all at once. The message is tied to the
 * input (`aria-describedby`, `aria-invalid`), so screen readers read it with the field.
 * With reduced motion there is no shake and the message simply appears.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-field__control[data-shake] { animation: drape-field-shake 360ms var(--dui-ease-out, ease-out); }
@keyframes drape-field-shake {
  0%, 100% { translate: 0 0; } 20% { translate: -6px 0; } 40% { translate: 5px 0; } 60% { translate: -3px 0; } 80% { translate: 2px 0; }
}
.drape-field__message { display: grid; grid-template-rows: 0fr; opacity: 0;
  transition: grid-template-rows var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out), opacity var(--dui-duration-base, 200ms) linear; }
.drape-field__message[data-open] { grid-template-rows: 1fr; opacity: 1; }
.drape-field__message > span { min-height: 0; overflow: hidden; color: var(--destructive, #c00); font-size: 0.8125rem; padding-top: 0.35rem; }
@media (prefers-reduced-motion: reduce) {
  .drape-field__control[data-shake] { animation: none; }
  .drape-field__message { transition: none; }
}
}
`;

interface FieldErrorProps {
  label: string;
  /** The error message, or empty when the value is fine. */
  error?: string;
  /** Bump this to shake again for the same error (a second submit). */
  attempt?: number;
  children: (props: {
    id: string;
    "aria-invalid": boolean;
    "aria-describedby": string;
  }) => ReactNode;
}

export function FieldError({ label, error, attempt = 0, children }: FieldErrorProps) {
  const id = useId();
  const control = useRef<HTMLDivElement>(null);
  const messageId = `${id}-error`;

  // biome-ignore lint/correctness/useExhaustiveDependencies: shake on each new error or attempt
  useEffect(() => {
    const el = control.current;
    if (!el || !error) return;
    el.removeAttribute("data-shake");
    void el.offsetWidth; // restart the animation
    el.setAttribute("data-shake", "");
  }, [error, attempt]);

  return (
    <div className="grid gap-1.5">
      <style href="drapeui-field-error" precedence="drapeui">
        {css}
      </style>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <div
        ref={control}
        className="drape-field__control"
        onAnimationEnd={(e) => e.currentTarget.removeAttribute("data-shake")}
      >
        {children({ id, "aria-invalid": Boolean(error), "aria-describedby": messageId })}
      </div>
      <div className="drape-field__message" data-open={error ? "" : undefined}>
        <span id={messageId}>{error}</span>
      </div>
    </div>
  );
}
```

```tsx
<FieldError label="Email" error={error} attempt={attempt}>
  {(props) => <input {...props} type="email" value={email} onChange={…} />}
</FieldError>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| shake | none; colour and message only | 6px, 360ms | 9px, 420ms |
| message | `--dui-duration-base` | the same | the same |

## Accessibility

- `aria-invalid` and `aria-describedby` on the input; the message is real text.
- The colour is never the only sign: the message says what's wrong and how to fix it.
- With reduced motion there's no shake and the message simply appears.
