"use client";

import { ArrowUp } from "lucide-react";
import { type RefObject, useCallback, useLayoutEffect, useRef } from "react";

/**
 * Rows that glide to their new places when a table is re-sorted, and a column header whose
 * arrow turns to show the direction. The glide is FLIP: call the function `useFlipRows`
 * returns just before you change the order; it notes where every `[data-flip-key]` row sits,
 * and after React re-renders each row starts at its old spot and slides to the new one with
 * a transform. A second sort mid-glide starts from where the rows are, not where they were.
 * With reduced motion the rows simply swap.
 */
const css = `
.drape-sort { display: inline-flex; align-items: center; gap: 0.3rem; border-radius: 0.375rem;
  margin-inline: -0.375rem; padding: 0.125rem 0.375rem; font: inherit; color: inherit; cursor: pointer;
  transition: color var(--dui-duration-fast, 120ms) var(--dui-ease-out, ease-out), background-color var(--dui-duration-fast, 120ms) var(--dui-ease-out, ease-out); }
.drape-sort:hover { background: color-mix(in oklab, currentColor 8%, transparent); }
.drape-sort:focus-visible { outline: 2px solid var(--ring, currentColor); outline-offset: 1px; }
.drape-sort[data-align="end"] { flex-direction: row-reverse; }
.drape-sort-arrow { width: 0.85em; height: 0.85em; flex: none; opacity: 0; transform: rotate(0deg) translateY(1px);
  transition: transform var(--dui-duration-slow, 400ms) var(--dui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1)),
    opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out); }
.drape-sort:hover .drape-sort-arrow, .drape-sort:focus-visible .drape-sort-arrow { opacity: 0.45; }
.drape-sort[data-dir] .drape-sort-arrow { opacity: 1; }
.drape-sort[data-dir="desc"] .drape-sort-arrow { transform: rotate(180deg) translateY(-1px); }
@media (prefers-reduced-motion: reduce) {
  .drape-sort-arrow { transition: opacity var(--dui-duration-fast, 120ms) linear; }
}
`;

export type SortDirection = "asc" | "desc" | null;

/** The `aria-sort` value for a header cell. */
export const ariaSort = (dir: SortDirection) =>
  dir === "asc" ? "ascending" : dir === "desc" ? "descending" : "none";

const ms = (value: string, fallback: number) => {
  const v = value.trim();
  if (v.endsWith("ms")) return Number.parseFloat(v);
  if (v.endsWith("s")) return Number.parseFloat(v) * 1000;
  return fallback;
};

/**
 * FLIP for a list of rows inside `root`. Mark each row with `data-flip-key`. Call the
 * returned function right before the state change that reorders them; `order` is anything
 * that changes when the order does (a joined list of keys works).
 */
export function useFlipRows(root: RefObject<HTMLElement | null>, order: string) {
  const before = useRef<Map<string, number> | null>(null);

  const capture = useCallback(() => {
    const el = root.current;
    if (!el) return;
    const map = new Map<string, number>();
    for (const row of el.querySelectorAll<HTMLElement>("[data-flip-key]")) {
      map.set(row.dataset.flipKey ?? "", row.getBoundingClientRect().top);
    }
    before.current = map;
  }, [root]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the order changes
  useLayoutEffect(() => {
    const el = root.current;
    const old = before.current;
    before.current = null;
    if (!el || !old) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const style = getComputedStyle(el);
    const duration = ms(style.getPropertyValue("--dui-duration-slow"), 400) * 1.25;
    const easing =
      style.getPropertyValue("--dui-ease-out").trim() || "cubic-bezier(0.2, 0.8, 0.2, 1)";
    for (const row of el.querySelectorAll<HTMLElement>("[data-flip-key]")) {
      const from = old.get(row.dataset.flipKey ?? "");
      if (from === undefined) continue;
      for (const a of row.getAnimations()) a.cancel();
      const dy = from - row.getBoundingClientRect().top;
      if (Math.abs(dy) < 1) continue;
      row.animate([{ transform: `translateY(${Math.round(dy)}px)` }, { transform: "none" }], {
        duration,
        easing,
      });
    }
  }, [order, root]);

  return capture;
}

interface SortButtonProps {
  label: string;
  direction: SortDirection;
  onSort: () => void;
  /** "end" puts the arrow on the left, for right-aligned number columns. */
  align?: "start" | "end";
}

/** The button inside a sortable header cell. Put `aria-sort={ariaSort(direction)}` on the cell. */
export function SortButton({ label, direction, onSort, align = "start" }: SortButtonProps) {
  return (
    <button
      type="button"
      className="drape-sort"
      data-dir={direction ?? undefined}
      data-align={align}
      onClick={onSort}
    >
      <style href="drapeui-sort-rows" precedence="drapeui">
        {css}
      </style>
      <span>{label}</span>
      <ArrowUp aria-hidden className="drape-sort-arrow" />
    </button>
  );
}
