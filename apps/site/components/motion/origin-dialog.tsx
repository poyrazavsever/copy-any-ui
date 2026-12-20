"use client";

import { type ReactNode, type RefObject, useEffect, useLayoutEffect, useRef } from "react";
import { reducedMotion, trapTab, useEscape, usePresence } from "./overlay-utils";

/**
 * A dialog that grows out of the button that opened it and shrinks back into it when it
 * closes, so you can see where it came from and where it went. The scale's origin is the
 * trigger's centre, measured each time it opens, so two buttons on opposite sides of the
 * screen open the same dialog from two different places.
 *
 * It renders inside the nearest positioned ancestor (an app window, a panel), never over
 * the whole page. Focus moves in and back to the trigger; Tab stays inside; Escape closes.
 * As an `alertdialog` a press outside doesn't close it: the dialog gives a short shake to
 * say a choice is needed. Children marked `data-rise` (with `--i` for their order) rise in
 * one after another once the dialog has opened, and again whenever they are new.
 */
const css = `
.drape-od { position: absolute; inset: 0; z-index: 30; display: grid; place-items: center; padding: 1rem; }
.drape-od[data-placement="top"] { align-items: start; padding-top: clamp(1rem, 10%, 4rem); }
.drape-od__backdrop { position: absolute; inset: 0; background: color-mix(in oklab, var(--background, #fff) 60%, transparent);
  backdrop-filter: blur(2px); animation: drape-od-fade var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out) both; }
.drape-od__panel { position: relative; width: 100%; outline: none;
  animation: drape-od-in var(--dui-duration-slow, 360ms) var(--dui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1)) both; }
.drape-od[data-state="closed"] { pointer-events: none; }
.drape-od[data-state="closed"] .drape-od__panel { animation: drape-od-out var(--dui-duration-base, 200ms) cubic-bezier(0.4, 0, 1, 1) both; }
.drape-od[data-state="closed"] .drape-od__backdrop { animation: drape-od-fade var(--dui-duration-base, 200ms) ease-in reverse both; }
.drape-od[data-state="open"] [data-rise] {
  animation: drape-od-rise var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out) both;
  animation-delay: calc(var(--dui-duration-fast, 120ms) + min(var(--i, 0), 10) * var(--dui-stagger, 40ms)); }
@keyframes drape-od-fade { from { opacity: 0; } }
@keyframes drape-od-in { from { opacity: 0; transform: scale(0.12); } 40% { opacity: 1; } }
@keyframes drape-od-out { to { opacity: 0; transform: scale(0.12); } }
@keyframes drape-od-rise { from { opacity: 0; transform: translateY(8px); } }
@media (prefers-reduced-motion: reduce) {
  .drape-od__panel, .drape-od[data-state="closed"] .drape-od__panel { animation-name: drape-od-fade; }
  .drape-od[data-state="closed"] .drape-od__panel { animation-direction: reverse; }
  .drape-od[data-state="open"] [data-rise] { animation-name: drape-od-fade; animation-delay: 0ms; }
}
`;

interface OriginDialogProps {
  open: boolean;
  onClose: () => void;
  /** The button that opened it: the dialog grows from its centre, and focus returns to it. */
  triggerRef: RefObject<HTMLElement | null>;
  /** Id of the dialog's heading. */
  labelledBy: string;
  /** "alertdialog": a press outside shakes the dialog instead of closing it. */
  role?: "dialog" | "alertdialog";
  /** "top" sits it near the top, as a command palette does. */
  placement?: "center" | "top";
  /** Classes for the panel: width, background, radius. */
  className?: string;
  children: ReactNode;
}

export function OriginDialog({
  open,
  onClose,
  triggerRef,
  labelledBy,
  role = "dialog",
  placement = "center",
  className = "",
  children,
}: OriginDialogProps) {
  const { mounted, state } = usePresence(open, 220);
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);

  useEscape(open, onClose);

  // Measure where the trigger is relative to the panel's untransformed box, before paint.
  useLayoutEffect(() => {
    const r = root.current;
    const p = panel.current;
    const t = triggerRef.current;
    if (!open || !r || !p || !t) return;
    const box = r.getBoundingClientRect();
    const tr = t.getBoundingClientRect();
    const x = tr.left + tr.width / 2 - (box.left + p.offsetLeft);
    const y = tr.top + tr.height / 2 - (box.top + p.offsetTop);
    p.style.transformOrigin = `${Math.round(x)}px ${Math.round(y)}px`;
  }, [open, triggerRef]);

  // Focus in on open, back to the trigger on close.
  useEffect(() => {
    if (open) {
      wasOpen.current = true;
      const p = panel.current;
      const target = p?.querySelector<HTMLElement>("[data-autofocus]") ?? p;
      target?.focus({ preventScroll: true });
    } else if (wasOpen.current) {
      wasOpen.current = false;
      triggerRef.current?.focus({ preventScroll: true });
    }
  }, [open, triggerRef]);

  const pressOutside = () => {
    if (role === "dialog") return onClose();
    panel.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus({ preventScroll: true });
    if (reducedMotion()) return;
    panel.current?.animate(
      [
        { transform: "translateX(0)" },
        { transform: "translateX(-9px)" },
        { transform: "translateX(8px)" },
        { transform: "translateX(-6px)" },
        { transform: "translateX(4px)" },
        { transform: "translateX(-2px)" },
        { transform: "translateX(0)" },
      ],
      { duration: 420, easing: "ease-out" },
    );
  };

  if (!mounted) return null;
  return (
    <div ref={root} className="drape-od" data-state={state} data-placement={placement}>
      <style href="drapeui-origin-dialog" precedence="drapeui">
        {css}
      </style>
      <div className="drape-od__backdrop" aria-hidden onPointerDown={pressOutside} />
      {/* biome-ignore lint/a11y/noStaticElementInteractions lint/a11y/useAriaPropsSupportedByRole: role is "dialog" or "alertdialog"; Tab is kept inside */}
      <div
        ref={panel}
        role={role}
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        className={`drape-od__panel ${className}`}
        onKeyDown={trapTab}
      >
        {children}
      </div>
    </div>
  );
}
