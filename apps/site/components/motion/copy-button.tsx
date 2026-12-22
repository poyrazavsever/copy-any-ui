"use client";

import { Check, Copy } from "lucide-react";
import { type ComponentProps, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

/**
 * A copy button: "Copied" and a check mark rise in with a small pop as the copy label
 * leaves upward, and screen readers hear it. Both states share one grid cell, so the button
 * keeps its width. After a moment it goes back.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
  .drape-copy { display: inline-grid; }
}
@keyframes drape-copy-pop { 0% { transform: scale(0.5); } 60% { transform: scale(var(--pop-scale, 1.2)); } 100% { transform: scale(1); } }
.drape-copy { overflow: clip; }
.drape-copy > * {
  grid-area: 1 / 1; display: inline-flex; align-items: center; justify-content: center;
  gap: var(--copy-gap, 0.45em);
  transition: opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out),
    transform var(--dui-duration-slow, 320ms) var(--dui-ease-out, ease-out);
}
.drape-copy svg { width: 0.9em; height: 0.9em; }
/* "Copied" rises in from below; the copy label leaves upward. */
.drape-copy > [data-state="done"]:not([data-on]) { opacity: 0; transform: translateY(80%); }
.drape-copy > [data-state="idle"]:not([data-on]) { opacity: 0; transform: translateY(-80%); }
.drape-copy > [data-state="done"][data-on] svg { animation: drape-copy-pop var(--dui-duration-slow, 320ms) var(--dui-ease-spring, var(--dui-ease-out, ease-out)) calc(var(--dui-duration-fast, 120ms) * 0.5) both; }
@media (prefers-reduced-motion: reduce) {
  .drape-copy > * { transform: none !important; }
  .drape-copy > [data-state="done"] svg { animation: none; }
}
`;

type CopyButtonProps = Omit<ComponentProps<typeof Button>, "onClick"> & {
  /** The text to put on the clipboard. */
  text: string;
  label?: string;
  doneLabel?: string;
  /** How long "Copied" stays, in ms. */
  hold?: number;
};

export function CopyButton({
  text,
  label = "Copy",
  doneLabel = "Copied",
  hold = 1600,
  variant = "outline",
  ...props
}: CopyButtonProps) {
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return;
    }
    setDone(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setDone(false), hold);
  };

  return (
    <Button variant={variant} {...props} onClick={copy}>
      <style href="drapeui-copy-button" precedence="drapeui">
        {css}
      </style>
      <span className="drape-copy">
        <span data-state="idle" data-on={!done || undefined} aria-hidden={done}>
          <Copy /> {label}
        </span>
        <span data-state="done" data-on={done || undefined} aria-hidden={!done}>
          <Check /> {doneLabel}
        </span>
      </span>
      <span className="sr-only" aria-live="polite">
        {done ? doneLabel : ""}
      </span>
    </Button>
  );
}
