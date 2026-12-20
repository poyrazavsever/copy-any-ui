"use client";

import { type ReactNode, type RefObject, useEffect, useRef } from "react";
import { trapTab, useEscape } from "./overlay-utils";

/**
 * A drawer that slides in from the edge and nudges the page aside as it comes, so the page
 * steps back rather than being covered. The page shifts and shrinks a little, takes rounded
 * corners and dims; a press on it, or Escape, closes the drawer. Children of the drawer
 * marked `data-rise` (with `--i`) slide in just behind it, one after another.
 *
 * While open, the page behind is `inert`: no tabbing into it. Focus moves into the drawer
 * and back to the button that opened it. Only transform and opacity animate; with reduced
 * motion the drawer fades instead of sliding and the page stays put.
 */
const css = `
.drape-drawer { position: relative; height: 100%; overflow: hidden; isolation: isolate;
  background: var(--drawer-behind, color-mix(in oklab, var(--foreground, #000) 12%, var(--background, #fff))); }
.drape-drawer__main { height: 100%; transform-origin: 50% 50%; background: var(--background, #fff);
  transition: transform var(--dui-duration-slow, 360ms) var(--dui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1)),
    border-radius var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out); }
.drape-drawer[data-open] .drape-drawer__main { transform: translateX(calc(-1 * var(--drawer-push, 1rem))) scale(0.94); border-radius: 0.9rem; overflow: hidden; }
.drape-drawer__scrim { position: absolute; inset: 0; z-index: 10; background: color-mix(in oklab, var(--foreground, #000) 22%, transparent);
  opacity: 0; visibility: hidden;
  transition: opacity var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out), visibility 0s linear var(--dui-duration-slow, 360ms); }
.drape-drawer[data-open] .drape-drawer__scrim { opacity: 1; visibility: visible; transition-delay: 0s; }
.drape-drawer__panel { position: absolute; top: 0; bottom: 0; right: 0; z-index: 20; width: min(var(--drawer-width, 20rem), 88%);
  display: flex; flex-direction: column; outline: none; transform: translateX(105%); visibility: hidden;
  transition: transform var(--dui-duration-base, 220ms) cubic-bezier(0.4, 0, 1, 1), visibility 0s linear var(--dui-duration-base, 220ms); }
.drape-drawer[data-side="left"] .drape-drawer__panel { right: auto; left: 0; transform: translateX(-105%); }
.drape-drawer[data-side="left"][data-open] .drape-drawer__main { transform: translateX(var(--drawer-push, 1rem)) scale(0.94); }
.drape-drawer[data-open] .drape-drawer__panel { transform: none; visibility: visible;
  transition: transform var(--dui-duration-slow, 360ms) var(--dui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1)), visibility 0s; }
.drape-drawer[data-open] .drape-drawer__panel [data-rise] {
  animation: drape-drawer-rise var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out) both;
  animation-delay: calc(var(--dui-duration-fast, 120ms) + min(var(--i, 0), 10) * var(--dui-stagger, 40ms)); }
@keyframes drape-drawer-rise { from { opacity: 0; transform: translateX(16px); } }
@media (prefers-reduced-motion: reduce) {
  .drape-drawer[data-open] .drape-drawer__main { transform: none; }
  .drape-drawer__panel, .drape-drawer[data-side="left"] .drape-drawer__panel { transform: none; opacity: 0; transition-property: opacity, visibility; }
  .drape-drawer[data-open] .drape-drawer__panel { opacity: 1; transition-property: opacity, visibility; }
  .drape-drawer[data-open] .drape-drawer__panel [data-rise] { animation: none; }
}
`;

interface DrawerLayoutProps {
  open: boolean;
  onClose: () => void;
  /** Id of the drawer's heading. */
  labelledBy: string;
  /** Focus returns here when the drawer closes. */
  triggerRef?: RefObject<HTMLElement | null>;
  side?: "left" | "right";
  /** What slides in. */
  drawer: ReactNode;
  /** Classes for the drawer panel: background, border, padding. */
  drawerClassName?: string;
  /** The page the drawer pushes aside. */
  children: ReactNode;
  className?: string;
}

export function DrawerLayout({
  open,
  onClose,
  labelledBy,
  triggerRef,
  side = "right",
  drawer,
  drawerClassName = "",
  children,
  className = "",
}: DrawerLayoutProps) {
  const panel = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);
  useEscape(open, onClose);

  useEffect(() => {
    if (open) {
      wasOpen.current = true;
      // Wait a frame: the panel is still `visibility: hidden` in this one.
      const id = requestAnimationFrame(() => {
        const p = panel.current;
        (p?.querySelector<HTMLElement>("[data-autofocus]") ?? p)?.focus({ preventScroll: true });
      });
      return () => cancelAnimationFrame(id);
    }
    if (wasOpen.current) {
      wasOpen.current = false;
      triggerRef?.current?.focus({ preventScroll: true });
    }
  }, [open, triggerRef]);

  return (
    <div className={`drape-drawer ${className}`} data-open={open || undefined} data-side={side}>
      <style href="drapeui-side-drawer" precedence="drapeui">
        {css}
      </style>
      <div className="drape-drawer__main" inert={open}>
        {children}
      </div>
      <div className="drape-drawer__scrim" aria-hidden onPointerDown={onClose} />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-hidden={!open}
        inert={!open}
        tabIndex={-1}
        className={`drape-drawer__panel ${drawerClassName}`}
        onKeyDown={trapTab}
      >
        {drawer}
      </div>
    </div>
  );
}
