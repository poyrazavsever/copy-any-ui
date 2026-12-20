"use client";

import {
  type CSSProperties,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { usePresence } from "./overlay-utils";

/**
 * A card that opens over a link or avatar after the pointer rests on it, with an arrow that
 * always points at what it belongs to. It waits (`openDelay`) so a pointer passing by
 * doesn't open it, and lingers (`closeDelay`) so you can cross the gap into it. It prefers
 * to sit above; with no room it goes below. Near an edge it slides sideways to stay inside
 * the nearest `[data-popover-bounds]` box, and the arrow slides the other way, still under
 * the anchor. It grows from the arrow's tip.
 *
 * The card describes its anchor (`role="tooltip"`, `aria-describedby`), so keep it to
 * reading, not buttons. It opens on mouse hover and on keyboard focus; Escape closes it.
 * Only transform and opacity animate.
 */
const css = `
.drape-hc { position: relative; display: inline-block; }
.drape-hc__card { position: absolute; z-index: 40; left: var(--hc-left, 0px); bottom: calc(100% + 10px); width: max-content; max-width: var(--hc-width, 18rem);
  transform-origin: var(--hc-arrow, 50%) 100%;
  animation: drape-hc-in var(--dui-duration-base, 220ms) var(--dui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1)) both; }
.drape-hc__card[data-side="bottom"] { bottom: auto; top: calc(100% + 10px); transform-origin: var(--hc-arrow, 50%) 0%; --hc-from: -6px; }
.drape-hc__card[data-state="closed"] { animation: drape-hc-out var(--dui-duration-fast, 120ms) ease-in both; pointer-events: none; }
.drape-hc__arrow { position: absolute; left: var(--hc-arrow, 50%); bottom: -5px; width: 10px; height: 10px; margin-left: -5px; rotate: 45deg; border-radius: 2px; }
.drape-hc__card[data-side="bottom"] .drape-hc__arrow { bottom: auto; top: -5px; rotate: 225deg; }
@keyframes drape-hc-in { from { opacity: 0; transform: translateY(var(--hc-from, 6px)) scale(0.94); } }
@keyframes drape-hc-out { to { opacity: 0; transform: scale(0.97); } }
@media (prefers-reduced-motion: reduce) {
  .drape-hc__card { animation-name: drape-hc-fade; }
  @keyframes drape-hc-fade { from { opacity: 0; } }
  .drape-hc__card[data-state="closed"] { animation: drape-hc-fade var(--dui-duration-fast, 120ms) linear reverse both; }
}
`;

interface HoverCardProps {
  /** The anchor: a link, a button, an avatar. It must be focusable. */
  children: ReactNode;
  /** What the card shows. Mounted only while the card is open. */
  content: ReactNode;
  openDelay?: number;
  closeDelay?: number;
  /** Largest width of the card, as CSS. */
  width?: string;
  /** Classes for the card: background, border, padding. Its colour also fills the arrow. */
  cardClassName?: string;
  className?: string;
  style?: CSSProperties;
}

export function HoverCard({
  children,
  content,
  openDelay = 500,
  closeDelay = 150,
  width = "18rem",
  cardClassName = "bg-popover text-popover-foreground border shadow-lg",
  className = "",
  style,
}: HoverCardProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const { mounted, state } = usePresence(open, 120);
  const [side, setSide] = useState<"top" | "bottom">("top");
  const wrap = useRef<HTMLSpanElement>(null);
  const card = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const later = useCallback((next: boolean, ms: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(next), ms);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      clearTimeout(timer.current);
      setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // Link the card to the anchor while it's open.
  useEffect(() => {
    const anchor = wrap.current?.querySelector<HTMLElement>("a, button, [tabindex]");
    if (!anchor || !open) return;
    anchor.setAttribute("aria-describedby", id);
    return () => anchor.removeAttribute("aria-describedby");
  }, [open, id]);

  // Place it: above or below, slid inside the bounds, arrow under the anchor's centre.
  useLayoutEffect(() => {
    const w = wrap.current;
    const c = card.current;
    if (!open || !w || !c) return;
    const bounds = (
      w.closest("[data-popover-bounds]") ?? document.documentElement
    ).getBoundingClientRect();
    const a = w.getBoundingClientRect();
    const cw = c.offsetWidth;
    const ch = c.offsetHeight;
    const pad = 8;
    const above = a.top - bounds.top;
    const below = bounds.bottom - a.bottom;
    // Above if it fits; otherwise below if that fits; otherwise wherever there's more room.
    const nextSide =
      above >= ch + 18 ? "top" : below >= ch + 18 || below > above ? "bottom" : "top";
    setSide(nextSide);
    const ideal = a.width / 2 - cw / 2;
    const min = bounds.left + pad - a.left;
    const max = bounds.right - pad - a.left - cw;
    const left = Math.round(Math.max(min, Math.min(ideal, max)));
    const arrow = Math.round(Math.max(14, Math.min(cw - 14, a.width / 2 - left)));
    c.style.setProperty("--hc-left", `${left}px`);
    c.style.setProperty("--hc-arrow", `${arrow}px`);
  }, [open]);

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: hover and focus on the anchor inside open the card
    <span
      ref={wrap}
      className={`drape-hc ${className}`}
      style={style}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") later(true, open ? 0 : openDelay);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") later(false, closeDelay);
      }}
      onFocus={(e) => {
        if ((e.target as HTMLElement).matches(":focus-visible")) later(true, 120);
      }}
      onBlur={() => later(false, 0)}
    >
      <style href="drapeui-hover-card" precedence="drapeui">
        {css}
      </style>
      {children}
      {mounted && (
        <span
          ref={card}
          id={id}
          role="tooltip"
          data-state={state}
          data-side={side}
          className={`drape-hc__card block rounded-xl text-left ${cardClassName}`}
          style={{ "--hc-width": width } as React.CSSProperties}
        >
          <span className="relative block">{content}</span>
          <span aria-hidden className="drape-hc__arrow border-r border-b bg-inherit" data-arrow />
        </span>
      )}
    </span>
  );
}
