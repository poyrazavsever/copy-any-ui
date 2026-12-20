"use client";

import { type RefObject, useEffect, useState } from "react";

/**
 * Small helpers shared by drapeui's popups (origin dialog, sheet, drawer, lightbox…).
 * None of them animate anything; they keep a closing popup mounted long enough to play its
 * exit, close it on Escape, keep Tab inside it, and read timing tokens for the Web
 * Animations API.
 */

export const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Keeps something mounted for `exitMs` after `open` turns false, so its closing animation
 * can play. `state` is what to put on `data-state`.
 */
export function usePresence(open: boolean, exitMs: number) {
  const [mounted, setMounted] = useState(open);
  useEffect(() => {
    if (open) {
      setMounted(true);
      return;
    }
    const t = setTimeout(() => setMounted(false), reducedMotion() ? 0 : exitMs);
    return () => clearTimeout(t);
  }, [open, exitMs]);
  return { mounted: open || mounted, state: open ? ("open" as const) : ("closed" as const) };
}

/**
 * Escape closes the popup. The key is marked handled, so a page-level dialog the popup sits
 * in (drapeui's demo modal, for one) doesn't close too.
 */
export function useEscape(active: boolean, onEscape: () => void) {
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      e.preventDefault();
      onEscape();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [active, onEscape]);
}

/** A pointer press outside every given element closes the popup. */
export function useOutsidePress(
  active: boolean,
  refs: RefObject<HTMLElement | null>[],
  onOutside: () => void,
) {
  useEffect(() => {
    if (!active) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (refs.some((r) => r.current?.contains(t))) return;
      onOutside();
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [active, refs, onOutside]);
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export const focusables = (root: HTMLElement) =>
  [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => !el.closest("[inert]"));

/** Tab and Shift+Tab wrap around inside `root` instead of leaving it. Use as onKeyDown. */
export function trapTab(e: React.KeyboardEvent<HTMLElement>) {
  if (e.key !== "Tab") return;
  const list = focusables(e.currentTarget);
  if (!list.length) return;
  const first = list[0];
  const last = list[list.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}

/** Reads a duration token such as `--dui-duration-slow` in ms, for element.animate(). */
export function tokenMs(el: Element, name: string, fallback: number) {
  if (reducedMotion()) return 0;
  const raw = getComputedStyle(el).getPropertyValue(name).trim();
  const n = Number.parseFloat(raw);
  if (Number.isNaN(n)) return fallback;
  return raw.endsWith("ms") ? n : raw.endsWith("s") ? n * 1000 : n;
}

/** Reads an easing token such as `--dui-ease-out`, for element.animate(). */
export function tokenEase(el: Element, name: string, fallback: string) {
  return getComputedStyle(el).getPropertyValue(name).trim() || fallback;
}
