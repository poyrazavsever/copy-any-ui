"use client";

import { type ReactNode, useCallback, useEffect, useId, useRef, useState } from "react";

/**
 * One tooltip for a whole toolbar, which glides from button to button instead of fading out
 * and back in for each. The first one waits a moment (so a pointer passing through doesn't
 * flash tips); once one is showing, the next button's tip is instant, and the bubble slides
 * over with its new words. After leaving the toolbar the tips stay "warm" for a moment, so
 * coming straight back skips the wait again.
 *
 * Mark each button with `data-tip="Bold"` and, if it has one, `data-keys="⌘ B"` (keys split
 * on spaces). Buttons still need their own `aria-label`; the tip is linked to the button it
 * describes with `aria-describedby`. It shows on mouse hover and on keyboard focus, never on
 * touch, and Escape hides it. Only transform and opacity animate.
 */
const css = `
.drape-glide { position: relative; }
.drape-glide__tip { position: absolute; left: 0; top: 0; z-index: 20; pointer-events: none;
  transform: translate(calc(var(--tip-x, 0px) - 50%), calc(var(--tip-y, 0px) - 100% - 8px)); }
.drape-glide__tip[data-glide] { transition: transform var(--dui-duration-base, 220ms) var(--dui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1)); }
.drape-glide__bubble { opacity: 0; transform: translateY(3px) scale(0.96); transform-origin: 50% 100%;
  transition: opacity var(--dui-duration-fast, 120ms) linear, transform var(--dui-duration-fast, 120ms) var(--dui-ease-out, ease-out); }
.drape-glide__tip[data-visible] .drape-glide__bubble { opacity: 1; transform: none; }
.drape-glide__label { animation: drape-glide-swap var(--dui-duration-base, 220ms) var(--dui-ease-out, ease-out) both; }
.drape-glide__tip:not([data-glide]) .drape-glide__label { animation: none; }
@keyframes drape-glide-swap { from { opacity: 0; transform: translateX(calc(var(--tip-dir, 0) * 6px)); } }
@media (prefers-reduced-motion: reduce) {
  .drape-glide__tip[data-glide] { transition: none; }
  .drape-glide__bubble { transform: none !important; }
  .drape-glide__label { animation: none; }
}
`;

interface Tip {
  label: string;
  keys: string[];
  x: number;
  y: number;
  el: HTMLElement;
}

interface GlideTooltipsProps {
  /** The toolbar's accessible name. */
  label: string;
  /** Wait before the first tip, in ms. */
  delay?: number;
  className?: string;
  /** Buttons with `data-tip` (and optional `data-keys`). */
  children: ReactNode;
}

export function GlideTooltips({
  label,
  delay = 450,
  className = "",
  children,
}: GlideTooltipsProps) {
  const tipId = useId();
  const root = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<Tip | null>(null);
  const [visible, setVisible] = useState(false);
  const [glide, setGlide] = useState(false);
  const [dir, setDir] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const warmUntil = useRef(0);
  const shown = useRef(false);
  const current = useRef<HTMLElement | null>(null);

  const measure = useCallback((el: HTMLElement): Tip | null => {
    const r = root.current;
    if (!r) return null;
    const rr = r.getBoundingClientRect();
    const er = el.getBoundingClientRect();
    return {
      label: el.dataset.tip ?? "",
      keys: el.dataset.keys?.split(" ").filter(Boolean) ?? [],
      x: Math.round(er.left - rr.left + er.width / 2),
      y: Math.round(er.top - rr.top),
      el,
    };
  }, []);

  const show = useCallback(
    (el: HTMLElement) => {
      if (current.current === el && shown.current) return;
      const prev = current.current;
      current.current = el;
      clearTimeout(timer.current);
      const next = measure(el);
      if (!next) return;
      const go = (gliding: boolean) => {
        prev?.removeAttribute("aria-describedby");
        el.setAttribute("aria-describedby", tipId);
        setDir(prev ? Math.sign(next.x - (measure(prev)?.x ?? next.x)) : 0);
        setGlide(gliding);
        setTip(next);
        setVisible(true);
        shown.current = true;
      };
      if (shown.current) go(true);
      else if (performance.now() < warmUntil.current) go(false);
      else timer.current = setTimeout(() => go(false), delay);
    },
    [delay, measure, tipId],
  );

  const hide = useCallback(() => {
    clearTimeout(timer.current);
    if (shown.current) warmUntil.current = performance.now() + 500;
    shown.current = false;
    current.current?.removeAttribute("aria-describedby");
    current.current = null;
    setVisible(false);
  }, []);

  useEffect(() => {
    if (!visible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") hide();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [visible, hide]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const target = (e: React.SyntheticEvent) =>
    (e.target as HTMLElement).closest<HTMLElement>("[data-tip]");

  return (
    <div
      ref={root}
      role="toolbar"
      aria-label={label}
      className={`drape-glide ${className}`}
      onPointerOver={(e) => {
        if (e.pointerType !== "mouse") return;
        const t = target(e);
        if (t) show(t);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") hide();
      }}
      onPointerDown={(e) => {
        if (e.pointerType !== "mouse") hide();
      }}
      onFocus={(e) => {
        const t = target(e);
        if (t?.matches(":focus-visible")) {
          warmUntil.current = performance.now() + 500;
          show(t);
        }
      }}
      onKeyDown={(e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        const list = [...(root.current?.querySelectorAll<HTMLElement>("[data-tip]") ?? [])];
        const i = list.indexOf(document.activeElement as HTMLElement);
        if (i < 0) return;
        e.preventDefault();
        list[(i + (e.key === "ArrowRight" ? 1 : -1) + list.length) % list.length]?.focus();
      }}
      onBlur={(e) => {
        if (!root.current?.contains(e.relatedTarget as Node)) hide();
      }}
    >
      <style href="drapeui-glide-tooltip" precedence="drapeui">
        {css}
      </style>
      {children}
      <div
        className="drape-glide__tip"
        data-visible={visible || undefined}
        data-glide={glide || undefined}
        style={
          {
            "--tip-x": `${tip?.x ?? 0}px`,
            "--tip-y": `${tip?.y ?? 0}px`,
            "--tip-dir": dir,
          } as React.CSSProperties
        }
      >
        <div
          id={tipId}
          role="tooltip"
          className="drape-glide__bubble relative flex items-center gap-2 whitespace-nowrap rounded-md bg-foreground px-2 py-1 text-xs font-medium text-background shadow-md"
        >
          <span key={tip?.label} className="drape-glide__label flex items-center gap-2">
            {tip?.label}
            {tip?.keys.length ? (
              <span className="flex gap-0.5">
                {tip.keys.map((k) => (
                  <kbd
                    key={k}
                    className="grid h-4 min-w-4 place-items-center rounded-[4px] bg-background/15 px-1 font-sans text-[10px] leading-none"
                  >
                    {k}
                  </kbd>
                ))}
              </span>
            ) : null}
          </span>
          <span
            aria-hidden
            className="absolute -bottom-1 left-1/2 size-2 -translate-x-1/2 rotate-45 rounded-[1px] bg-foreground"
          />
        </div>
      </div>
    </div>
  );
}
