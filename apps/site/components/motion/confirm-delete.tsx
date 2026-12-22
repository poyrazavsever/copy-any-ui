"use client";

import { Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

/**
 * A small delete icon that asks before it acts: press it and it widens into "Delete?" with
 * a confirm and a cancel, in place, without a dialog. It closes again if you press Cancel,
 * press Escape, or leave it alone for a few seconds. Focus moves to Confirm, and back.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-confirm { margin: 0; padding: 0; border: 0; min-width: 0; display: inline-flex; align-items: center; gap: 0.35rem; }
.drape-confirm-ask { display: grid; grid-template-columns: 0fr; opacity: 0;
  transition: grid-template-columns var(--dui-duration-slow, 320ms) var(--dui-ease-out, ease-out), opacity var(--dui-duration-base, 200ms); }
.drape-confirm-ask > div { min-width: 0; overflow: clip; display: flex; align-items: center; gap: 0.35rem; white-space: nowrap; }
.drape-confirm[data-open] .drape-confirm-ask { grid-template-columns: 1fr; opacity: 1; }
@media (prefers-reduced-motion: reduce) { .drape-confirm-ask { transition: opacity var(--dui-duration-base, 200ms); } }
}
`;

export function ConfirmDelete({
  label = "Delete",
  onConfirm,
}: {
  label?: string;
  onConfirm: () => void;
}) {
  const [open, setOpen] = useState(false);
  const icon = useRef<HTMLButtonElement>(null);
  const yes = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const close = (refocus: boolean) => {
    clearTimeout(timer.current);
    setOpen(false);
    if (refocus) icon.current?.focus();
  };
  const openAsk = () => {
    setOpen(true);
    requestAnimationFrame(() => yes.current?.focus());
    timer.current = setTimeout(() => close(false), 4000);
  };

  return (
    <fieldset
      aria-label={label}
      className="drape-confirm"
      data-open={open || undefined}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) close(true);
      }}
    >
      <style href="drapeui-confirm-delete" precedence="drapeui">
        {css}
      </style>
      <Button
        ref={icon}
        variant="ghost"
        size="icon"
        aria-label={label}
        aria-expanded={open}
        onClick={() => (open ? close(true) : openAsk())}
      >
        <Trash2 />
      </Button>
      <div className="drape-confirm-ask" inert={!open}>
        <div>
          <span className="text-sm text-muted-foreground">Delete?</span>
          <Button
            ref={yes}
            size="sm"
            variant="destructive"
            onClick={() => {
              close(true);
              onConfirm();
            }}
          >
            Confirm
          </Button>
          <Button size="sm" variant="ghost" onClick={() => close(true)}>
            Cancel
          </Button>
        </div>
      </div>
    </fieldset>
  );
}
