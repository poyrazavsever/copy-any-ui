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

/**
 * A site navigation whose dropdown panel follows you between the top-level items. There is
 * one panel background: moving from "Product" to "Resources" glides it sideways and resizes
 * it to fit the next panel, while the old contents slide out the way you came and the new
 * ones slide in from the side you're heading. A small caret tracks the item. It opens on hover
 * after a short pause (so passing over it doesn't flash it open), on click or tap, and from
 * the keyboard: Left and Right move between items, Down enters the panel, Escape closes.
 * With reduced motion the panel jumps and the contents fade.
 */
const css = `
.drape-mega { position: relative; }
.drape-mega__view { position: absolute; z-index: 30; left: 0; right: 0; top: calc(100% + 10px); pointer-events: none;
  filter: drop-shadow(0 0 0.6px color-mix(in oklab, var(--foreground, #000) 30%, transparent)) drop-shadow(0 16px 24px rgb(0 0 0 / 0.14));
  transition: opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out), transform var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out); }
.drape-mega__view[data-closed] { opacity: 0; transform: translateY(-6px); transition-duration: var(--dui-duration-fast, 120ms); }
.drape-mega__bg { background: var(--popover, #fff); height: var(--h-max, 0px);
  clip-path: inset(0px var(--r, 0px) var(--b, 0px) var(--l, 0px) round 14px);
  transition: clip-path var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out); }
.drape-mega__caret { position: absolute; top: -5px; left: 0; width: 11px; height: 11px; background: var(--popover, #fff); border-radius: 2px;
  transform: translateX(var(--cx, 0px)) rotate(45deg);
  transition: transform var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out); }
.drape-mega__view[data-instant] .drape-mega__bg, .drape-mega__view[data-instant] .drape-mega__caret { transition: none; }
.drape-mega__panel { position: absolute; z-index: 31; top: calc(100% + 10px); max-width: 100%;
  transition: opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out), transform var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out), visibility 0s; }
.drape-mega__panel[data-state="before"], .drape-mega__panel[data-state="after"] { opacity: 0; visibility: hidden; pointer-events: none;
  transition: opacity var(--dui-duration-fast, 120ms) linear, transform var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out), visibility 0s linear var(--dui-duration-slow, 360ms); }
.drape-mega__panel[data-state="before"] { transform: translateX(-28px); }
.drape-mega__panel[data-state="after"] { transform: translateX(28px); }
.drape-mega__panel[data-state="active"] { transition-delay: 50ms, 0s, 0s; }
.drape-mega__chev { transition: transform var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out); }
[aria-expanded="true"] > .drape-mega__chev { transform: rotate(180deg); }
@media (prefers-reduced-motion: reduce) {
  .drape-mega__bg, .drape-mega__caret, .drape-mega__view { transition: none; }
  .drape-mega__panel, .drape-mega__panel[data-state] { transform: none !important; }
}
`;

export interface MegaNavItem {
  label: string;
  /** The panel's preferred width in px; it shrinks to fit narrow screens. */
  width: number;
  /** The panel; call `close` from a link once it's followed. */
  content: (close: () => void) => ReactNode;
}

interface MegaNavProps {
  label: string;
  items: MegaNavItem[];
  /** Plain links after the menus, e.g. Pricing. */
  after?: ReactNode;
  className?: string;
}

interface Geo {
  navW: number;
  maxH: number;
  boxes: { x: number; w: number; h: number; cx: number }[];
}

export function MegaNav({ label, items, after, className = "" }: MegaNavProps) {
  const id = useId();
  const [open, setOpen] = useState(-1);
  const [last, setLast] = useState(0);
  const [instant, setInstant] = useState(true);
  const [geo, setGeo] = useState<Geo | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const panelRefs = useRef<(HTMLElement | null)[]>([]);
  const timers = useRef<{
    open?: ReturnType<typeof setTimeout>;
    close?: ReturnType<typeof setTimeout>;
  }>({});
  const openedAt = useRef(0);
  const focusPanel = useRef(-1);

  const openRef = useRef(open);
  openRef.current = open;

  const show = useCallback((i: number) => {
    clearTimeout(timers.current.open);
    clearTimeout(timers.current.close);
    // From closed, the background appears in place; between items it glides.
    setInstant(openRef.current < 0);
    if (openRef.current !== i) openedAt.current = Date.now();
    openRef.current = i;
    setOpen(i);
    setLast(i);
  }, []);

  const hide = useCallback((refocus = false) => {
    clearTimeout(timers.current.open);
    clearTimeout(timers.current.close);
    const o = openRef.current;
    if (refocus && o >= 0) btnRefs.current[o]?.focus();
    openRef.current = -1;
    setOpen(-1);
  }, []);

  // Where each panel sits and how big it is, re-measured when the nav or a panel resizes.
  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const measure = () => {
      const navW = nav.clientWidth;
      const boxes = items.map((item, i) => {
        const b = btnRefs.current[i];
        const p = panelRefs.current[i];
        const w = Math.min(item.width, navW);
        const cx = b ? b.offsetLeft + b.offsetWidth / 2 : 0;
        const x = Math.round(Math.max(0, Math.min(cx - w / 2, navW - w)));
        return { x, w, h: p?.offsetHeight ?? 0, cx: Math.round(cx) };
      });
      setGeo({ navW, maxH: Math.max(0, ...boxes.map((b) => b.h)), boxes });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(nav);
    for (const p of panelRefs.current) if (p) ro.observe(p);
    return () => ro.disconnect();
  }, [items]);

  // Move focus into a panel once it's open (Down arrow).
  useEffect(() => {
    if (open < 0 || focusPanel.current !== open) return;
    focusPanel.current = -1;
    panelRefs.current[open]?.querySelector<HTMLElement>("a, button")?.focus();
  }, [open]);

  useEffect(() => {
    if (open < 0) return;
    const onDown = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) hide();
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open, hide]);

  useEffect(
    () => () => {
      clearTimeout(timers.current.open);
      clearTimeout(timers.current.close);
    },
    [],
  );

  const box = geo?.boxes[open >= 0 ? open : last];
  const viewStyle =
    geo && box
      ? ({
          "--h-max": `${geo.maxH}px`,
          "--l": `${box.x}px`,
          "--r": `${geo.navW - box.x - box.w}px`,
          "--b": `${geo.maxH - box.h}px`,
          "--cx": `${box.cx - 5.5}px`,
        } as CSSProperties)
      : undefined;

  const step = (i: number, d: 1 | -1) => {
    const n = items.length;
    const next = (i + d + n) % n;
    btnRefs.current[next]?.focus();
    if (open >= 0) show(next);
  };

  return (
    <nav
      ref={navRef}
      aria-label={label}
      className={`drape-mega ${className}`}
      onPointerEnter={() => clearTimeout(timers.current.close)}
      onPointerLeave={(e) => {
        if (e.pointerType !== "mouse") return;
        clearTimeout(timers.current.open);
        timers.current.close = setTimeout(() => hide(), 200);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open >= 0) {
          e.preventDefault();
          hide(true);
        }
      }}
      onBlur={(e) => {
        if (open >= 0 && e.relatedTarget && !navRef.current?.contains(e.relatedTarget as Node))
          hide();
      }}
    >
      <style href="drapeui-mega-nav" precedence="drapeui">
        {css}
      </style>
      <ul className="flex flex-wrap items-center gap-0.5">
        {items.map((item, i) => {
          const g = geo?.boxes[i];
          const ref = open >= 0 ? open : last;
          const state = i === open ? "active" : i < ref ? "before" : "after";
          return (
            <li key={item.label}>
              <button
                ref={(el) => {
                  btnRefs.current[i] = el;
                }}
                id={`${id}-t-${i}`}
                type="button"
                aria-expanded={open === i}
                aria-controls={`${id}-p-${i}`}
                onPointerEnter={(e) => {
                  if (e.pointerType !== "mouse") return;
                  clearTimeout(timers.current.open);
                  if (open >= 0) show(i);
                  else timers.current.open = setTimeout(() => show(i), 90);
                }}
                onClick={() => {
                  if (open === i && Date.now() - openedAt.current > 400) hide();
                  else show(i);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight") step(i, 1);
                  else if (e.key === "ArrowLeft") step(i, -1);
                  else if (e.key === "ArrowDown") {
                    focusPanel.current = i;
                    if (open === i)
                      panelRefs.current[i]?.querySelector<HTMLElement>("a, button")?.focus();
                    else show(i);
                  } else return;
                  e.preventDefault();
                }}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-sm font-medium text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-expanded:bg-muted aria-expanded:text-foreground sm:px-3"
              >
                {item.label}
                <svg
                  aria-hidden
                  viewBox="0 0 16 16"
                  className="drape-mega__chev size-3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                >
                  <path d="m4.5 6.5 3.5 3.5 3.5-3.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <section
                ref={(el) => {
                  panelRefs.current[i] = el;
                }}
                id={`${id}-p-${i}`}
                aria-labelledby={`${id}-t-${i}`}
                data-state={state}
                inert={i !== open}
                className="drape-mega__panel"
                style={{ left: g?.x ?? 0, width: g?.w ?? item.width }}
                onKeyDown={(e) => {
                  if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
                  const links = [
                    ...(panelRefs.current[i]?.querySelectorAll<HTMLElement>("a, button") ?? []),
                  ];
                  const at = links.indexOf(document.activeElement as HTMLElement);
                  if (e.key === "ArrowUp" && at <= 0) btnRefs.current[i]?.focus();
                  else
                    links[
                      Math.min(links.length - 1, at + (e.key === "ArrowDown" ? 1 : -1))
                    ]?.focus();
                  e.preventDefault();
                }}
              >
                {item.content(() => hide())}
              </section>
            </li>
          );
        })}
        {after}
      </ul>
      <div
        aria-hidden
        className="drape-mega__view"
        data-closed={open < 0 ? "" : undefined}
        data-instant={instant ? "" : undefined}
        style={viewStyle}
      >
        <div className="drape-mega__bg" />
        <span className="drape-mega__caret" />
      </div>
    </nav>
  );
}
