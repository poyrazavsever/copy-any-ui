---
name: icon-action
title: Icon action
category: button
summary: Icon buttons whose icon acts out what it does: a bell rings, refresh turns, a bin lifts its lid, a plane takes off.
---

# Icon action

Icon buttons whose icon acts out what it does when pressed, rested on or focused: a bell rings, a refresh arrow turns, a trash can lifts its lid, a paper plane takes off, a bookmark drops in. It makes a bare icon say what it's for.

## Use it for

- Toolbars and icon rows, where a label doesn't fit.
- One act per icon, matched to its meaning.

## Build it

Pure CSS keyed on `data-act`. Ring and drop are keyframes; spin, lid and fly are transitions. The lid finds the lid and handle paths by their shape (`path[d^="M3 6h18"]`), not by order, because icon sets reorder paths between versions; it hinges them together on the lid's left end with `transform-box: view-box`. Hover versions live inside `@media (hover: hover)`, and focus and press get the same act.

<!-- source: components/motion/icon-action.tsx -->
```tsx
import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";

/**
 * Icon buttons whose icon acts out what it does when pressed, hovered or focused: a bell
 * rings, a refresh arrow turns, a trash can lifts its lid, a paper plane takes off, a
 * bookmark drops. Each needs a `label`, which becomes its accessible name and its tooltip.
 * Pure CSS; the hover version only on devices that can hover.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-icon-action svg { overflow: visible; transition: transform var(--dui-duration-slow, 320ms) var(--dui-ease-spring, var(--dui-ease-out, ease-out)); }
.drape-icon-action svg * { transition: transform var(--dui-duration-slow, 320ms) var(--dui-ease-spring, var(--dui-ease-out, ease-out)), opacity var(--dui-duration-base, 200ms); transform-box: fill-box; }
@keyframes drape-ring-bell { 0%, 100% { transform: rotate(0); } 20% { transform: rotate(16deg); } 40% { transform: rotate(-13deg); } 60% { transform: rotate(8deg); } 80% { transform: rotate(-4deg); } }
@keyframes drape-fly { 0% { transform: none; opacity: 1; } 45% { transform: translate(140%, -140%) scale(0.6); opacity: 0; } 46% { transform: translate(-140%, 140%) scale(0.6); opacity: 0; } 100% { transform: none; opacity: 1; } }
@keyframes drape-drop { 0% { transform: translateY(-35%); } 60% { transform: translateY(8%); } 100% { transform: none; } }
.drape-icon-action[data-act="ring"] svg { transform-origin: 50% 10%; }
/* The lid and its handle, found by shape (icon sets reorder their paths), hinge together on the lid's left end. */
.drape-icon-action[data-act="lid"] svg > :is(path[d^="M3 6h18"], path[d^="M8 6V4"]) { transform-box: view-box; transform-origin: 3px 6px; }
@media (hover: hover) {
  .drape-icon-action[data-act="ring"]:hover svg { animation: drape-ring-bell 700ms ease-in-out; }
  .drape-icon-action[data-act="spin"]:hover svg { transform: rotate(180deg); }
  .drape-icon-action[data-act="lid"]:hover :is(path[d^="M3 6h18"], path[d^="M8 6V4"]) { transform: translateY(-1px) rotate(-16deg); }
  .drape-icon-action[data-act="fly"]:hover svg { transform: translate(12%, -12%); }
  .drape-icon-action[data-act="drop"]:hover svg { animation: drape-drop 450ms var(--dui-ease-out, ease-out); }
}
.drape-icon-action[data-act="ring"]:is(:focus-visible, :active) svg { animation: drape-ring-bell 700ms ease-in-out; }
.drape-icon-action[data-act="spin"]:is(:focus-visible) svg { transform: rotate(180deg); }
.drape-icon-action[data-act="spin"]:active svg { transform: rotate(360deg); transition-duration: calc(var(--dui-duration-slow, 320ms) * 1.6); }
.drape-icon-action[data-act="lid"]:is(:focus-visible, :active) :is(path[d^="M3 6h18"], path[d^="M8 6V4"]) { transform: translateY(-1px) rotate(-16deg); }
.drape-icon-action[data-act="fly"]:active svg { animation: drape-fly 700ms var(--dui-ease-in-out, ease-in-out); }
.drape-icon-action[data-act="fly"]:focus-visible svg { transform: translate(12%, -12%); }
.drape-icon-action[data-act="drop"]:is(:focus-visible, :active) svg { animation: drape-drop 450ms var(--dui-ease-out, ease-out); }
@media (prefers-reduced-motion: reduce) {
  .drape-icon-action svg, .drape-icon-action svg * { animation: none !important; transform: none !important; }
}
}
`;

type IconActionProps = ComponentProps<typeof Button> & {
  /** What the icon does: ring (bell), spin (refresh), lid (trash), fly (send), drop (bookmark). */
  act: "ring" | "spin" | "lid" | "fly" | "drop";
  /** The accessible name and tooltip: "Notifications", "Refresh". */
  label: string;
};

export function IconAction({
  act,
  label,
  variant = "ghost",
  size = "icon-lg",
  className = "",
  ...props
}: IconActionProps) {
  return (
    <>
      <style href="drapeui-icon-action" precedence="drapeui">
        {css}
      </style>
      <Button
        variant={variant}
        size={size}
        aria-label={label}
        title={label}
        data-act={act}
        className={`drape-icon-action ${className}`}
        {...props}
      />
    </>
  );
}
```

```tsx
<IconAction act="ring" label="Notifications"><Bell /></IconAction>
<IconAction act="lid" label="Delete"><Trash2 /></IconAction>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| Act length | `--dui-duration-slow` | same | same, with spring |

- The lid selector matches Lucide's trash icons. With another icon set, point it at that set's lid path.

## Accessibility

- `label` is the accessible name and the tooltip.
- With reduced motion the icons don't move.
