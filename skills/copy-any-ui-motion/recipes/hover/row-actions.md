---
name: row-actions
title: Row actions
category: hover
summary: Secondary actions that fade in on a row on hover and focus, and are always shown on touch screens.
---

# Row actions

A row, such as a file in a list or a line in a table, whose secondary actions fade in when the pointer rests on it, and whenever anything in the row has keyboard focus. On touch screens they're always shown.

## Use it for

- Dense lists where every row has the same few actions.
- Not for the one action people come to do: that should always be visible.

## Build it

No JavaScript. The actions fade from 0 to 1 opacity and keep their space when hidden, so nothing shifts. Hover inside `@media (hover: hover)`; `:focus-within` for the keyboard, so tabbing to the row's link brings the buttons up and the next Tab lands on them; `@media (hover: none)` shows them on phones. Actions that appear on hover alone fail both.

<!-- source: components/motion/row-actions.tsx -->
```tsx
import type { ReactNode } from "react";

/**
 * A row (a list item, a table row, a card) whose secondary actions fade in on hover, and
 * whenever anything in the row has keyboard focus. On touch screens they're always
 * shown: there's no hover to reveal them. The actions keep their space when hidden, so
 * nothing shifts when they appear. Pure CSS.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.cui-row-actions__actions {
  opacity: 0;
  transition: opacity var(--cui-duration-base, 200ms) var(--cui-ease-out, ease-out);
}
@media (hover: hover) {
  .cui-row-actions:hover .cui-row-actions__actions { opacity: 1; }
}
.cui-row-actions:focus-within .cui-row-actions__actions { opacity: 1; }
@media (hover: none) {
  .cui-row-actions__actions { opacity: 1; }
}
@media (prefers-reduced-motion: reduce) {
  .cui-row-actions__actions { transition: none; }
}
}
`;

export function RowActions({
  children,
  actions,
  className = "",
}: {
  /** The row's own content. */
  children: ReactNode;
  /** The actions: real buttons or links, so keyboard users can reach them. */
  actions: ReactNode;
  className?: string;
}) {
  return (
    <div className={`cui-row-actions ${className}`}>
      <style href="copy-any-ui-row-actions" precedence="copy-any-ui">
        {css}
      </style>
      {children}
      <div data-reveal className="cui-row-actions__actions">
        {actions}
      </div>
    </div>
  );
}
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| Fade | `--cui-duration-base` | same | same |

## Accessibility

- The actions are real buttons, always in the page and in the Tab order.
- Keyboard focus anywhere in the row shows them. With reduced motion they appear without the fade.

Tested in Chromium, Firefox and WebKit.
