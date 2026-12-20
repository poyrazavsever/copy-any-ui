"use client";

import { type KeyboardEvent, type ReactNode, useCallback, useId, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * The accordion's moving parts, so every accordion on the page opens the same way.
 *
 * - `DisclosureRegion` grows from nothing to its own height with `grid-template-rows: 0fr → 1fr`,
 *   so it never needs a measured height, and its content fades and rises a few pixels. When
 *   closed it is `inert`: nothing inside can be tabbed to or read.
 * - `PlusMinus` is two bars: the upright one turns flat and fades, so plus becomes minus.
 * - `ChevronMark` turns half a circle.
 * - `useDisclosureGroup` keeps which items are open: one at a time (`single`) or any (`multiple`).
 * - `accordionKeys` lets ↑ ↓ Home End move between the headers of the closest `[data-accordion]`.
 * - `SmoothDisclosure` puts them together: a heading, a button with `aria-expanded` and
 *   `aria-controls`, and the region labelled by the button.
 *
 * With reduced motion the region snaps open and shut, with only a short fade.
 */
const css = `
.drape-disclosure { display: grid; grid-template-rows: 1fr; min-width: 0;
  transition: grid-template-rows var(--dui-duration-slow, 360ms) var(--dui-ease-out, cubic-bezier(0.2, 0.8, 0.2, 1)); }
.drape-disclosure[data-open="false"] { grid-template-rows: 0fr; }
.drape-disclosure > .drape-disclosure__inner { min-height: 0; overflow: hidden;
  transition: opacity var(--dui-duration-base, 220ms) var(--dui-ease-out, ease-out), transform var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out); }
.drape-disclosure[data-open="false"] > .drape-disclosure__inner { opacity: 0; transform: translateY(-6px); }
.drape-plusminus { position: relative; display: inline-block; width: 0.75rem; height: 0.75rem; flex: none; }
.drape-plusminus::before, .drape-plusminus::after { content: ""; position: absolute; left: 0; top: calc(50% - 1px); width: 100%; height: 2px;
  border-radius: 2px; background: currentColor;
  transition: transform var(--dui-duration-slow, 360ms) var(--dui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1)), opacity var(--dui-duration-base, 220ms) ease-out; }
.drape-plusminus::after { transform: rotate(90deg); }
.drape-plusminus[data-open="true"]::after { transform: rotate(180deg); opacity: 0; }
.drape-plusminus[data-open="true"]::before { transform: rotate(180deg); }
.drape-chevron { flex: none; transition: transform var(--dui-duration-slow, 360ms) var(--dui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1)); }
.drape-chevron[data-open="true"] { transform: rotate(180deg); }
@media (prefers-reduced-motion: reduce) {
  .drape-disclosure { transition: none; }
  .drape-disclosure > .drape-disclosure__inner { transform: none !important; transition: opacity 120ms linear; }
  .drape-plusminus::before, .drape-plusminus::after, .drape-chevron { transition: none; }
}
`;

export function DisclosureStyles() {
  return (
    <style href="drapeui-smooth-disclosure" precedence="drapeui">
      {css}
    </style>
  );
}

interface RegionProps {
  open: boolean;
  id?: string;
  labelledBy?: string;
  className?: string;
  children: ReactNode;
}

/** The panel that grows open. Put padding on `className`, not on a wrapper around it. */
export function DisclosureRegion({ open, id, labelledBy, className, children }: RegionProps) {
  return (
    <section
      className="drape-disclosure"
      data-open={open}
      id={id}
      aria-labelledby={labelledBy}
      inert={!open}
    >
      <DisclosureStyles />
      <div className="drape-disclosure__inner">
        <div className={className}>{children}</div>
      </div>
    </section>
  );
}

export function PlusMinus({ open, className }: { open: boolean; className?: string }) {
  return (
    <span aria-hidden className={cn("drape-plusminus", className)} data-open={open}>
      <DisclosureStyles />
    </span>
  );
}

export function ChevronMark({ open, className }: { open: boolean; className?: string }) {
  return (
    <>
      <DisclosureStyles />
      <svg
        aria-hidden
        viewBox="0 0 16 16"
        className={cn("drape-chevron size-4", className)}
        data-open={open}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 6l4 4 4-4" />
      </svg>
    </>
  );
}

/** Which items are open. `single` closes the others; pressing the open one closes it. */
export function useDisclosureGroup(mode: "single" | "multiple", initial: string[] = []) {
  const [open, setOpen] = useState<string[]>(initial);
  const toggle = useCallback(
    (key: string) =>
      setOpen((cur) => {
        if (cur.includes(key)) return cur.filter((k) => k !== key);
        return mode === "single" ? [key] : [...cur, key];
      }),
    [mode],
  );
  const isOpen = useCallback((key: string) => open.includes(key), [open]);
  return { open, isOpen, toggle, setOpen };
}

/** ↑ ↓ Home End between the headers (`[data-accordion-trigger]`) of the closest `[data-accordion]`. */
export function accordionKeys(e: KeyboardEvent<HTMLElement>) {
  const keys = ["ArrowDown", "ArrowUp", "Home", "End"];
  if (!keys.includes(e.key)) return;
  const root = e.currentTarget.closest("[data-accordion]");
  if (!root) return;
  const triggers = Array.from(
    root.querySelectorAll<HTMLElement>("[data-accordion-trigger]"),
  ).filter((t) => t.closest("[data-accordion]") === root && !t.closest("[inert]"));
  const i = triggers.indexOf(e.currentTarget);
  if (i < 0) return;
  e.preventDefault();
  const next =
    e.key === "Home"
      ? 0
      : e.key === "End"
        ? triggers.length - 1
        : (i + (e.key === "ArrowDown" ? 1 : -1) + triggers.length) % triggers.length;
  triggers[next]?.focus();
}

interface SmoothDisclosureProps {
  title: ReactNode;
  children: ReactNode;
  open: boolean;
  onToggle: () => void;
  /** What sits at the end of the header. */
  icon?: "plus" | "chevron" | "none";
  /** Something before the title: an icon, a number. */
  leading?: ReactNode;
  className?: string;
  triggerClassName?: string;
  panelClassName?: string;
}

/** One accordion item: `<h3><button aria-expanded aria-controls>` and the region it opens. */
export function SmoothDisclosure({
  title,
  children,
  open,
  onToggle,
  icon = "plus",
  leading,
  className,
  triggerClassName,
  panelClassName,
}: SmoothDisclosureProps) {
  const id = useId();
  return (
    <div className={className} data-open={open}>
      <h3 className="m-0">
        <button
          type="button"
          id={`${id}-trigger`}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          data-accordion-trigger=""
          onClick={onToggle}
          onKeyDown={accordionKeys}
          className={cn(
            "flex w-full min-w-0 items-center gap-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring",
            triggerClassName,
          )}
        >
          {leading}
          <span className="min-w-0 flex-1">{title}</span>
          {icon === "plus" && <PlusMinus open={open} />}
          {icon === "chevron" && <ChevronMark open={open} />}
        </button>
      </h3>
      <DisclosureRegion
        open={open}
        id={`${id}-panel`}
        labelledBy={`${id}-trigger`}
        className={panelClassName}
      >
        {children}
      </DisclosureRegion>
    </div>
  );
}
