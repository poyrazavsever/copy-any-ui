"use client";

import { Search, ShoppingBag } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { menus, plainLinks } from "./data";
import s from "./mega-menu.module.css";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * One panel for every top-level item. The panel is always laid out at full size and only its clip-path moves, so a
 * switch never reflows; panes sit "before" or "after" the active one, which gives the slide its direction for free.
 */
export function MegaMenu() {
  const [open, setOpen] = useState(true);
  const [active, setActive] = useState(0);
  const headerRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);
  const panes = useRef<(HTMLDivElement | null)[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // The menu starts open and stays until dismissed; one opened by hover closes when the pointer leaves.
  const pinned = useRef(true);
  // The first click on an item that hover already opened keeps it open instead of closing it.
  const hovered = useRef(-1);
  const quietFocus = useRef(false);

  const measure = useCallback(() => {
    const panel = panelRef.current;
    const header = headerRef.current;
    const line = lineRef.current;
    if (!panel || !header || !line) return;
    const origin = panel.getBoundingClientRect().left;
    for (const [i, pane] of panes.current.entries()) {
      const trigger = triggers.current[i];
      if (!pane || !trigger) continue;
      const end = menus[i].align === "end";
      const x = end
        ? panel.offsetWidth - pane.offsetWidth
        : Math.min(
            Math.max(0, trigger.getBoundingClientRect().left - origin - (i ? 34 : 0)),
            panel.offsetWidth - pane.offsetWidth,
          );
      pane.style.left = `${x}px`;
    }
    const pane = panes.current[active];
    const trigger = triggers.current[active];
    if (!pane || !trigger) return;
    panel.style.setProperty("--l", `${pane.offsetLeft}px`);
    panel.style.setProperty("--r", `${panel.offsetWidth - pane.offsetLeft - pane.offsetWidth}px`);
    panel.style.setProperty("--b", `${panel.offsetHeight - pane.offsetHeight}px`);
    const box = trigger.getBoundingClientRect();
    line.style.transform = `translateX(${box.left - header.getBoundingClientRect().left}px) scaleX(${box.width / 100})`;
  }, [active]);

  useIsoLayoutEffect(measure, [measure]);
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const ro = new ResizeObserver(measure);
    ro.observe(panel);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [measure]);

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      if (panelRef.current?.contains(document.activeElement)) {
        quietFocus.current = true;
        triggers.current[active]?.focus();
        quietFocus.current = false;
      }
    };
    const onDown = (e: globalThis.PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open, active]);

  const show = (i: number) => {
    setActive(i);
    setOpen(true);
  };

  const onEnter = (e: PointerEvent, i: number) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(timer.current);
    if (open && active === i) return;
    // Short enough to feel instant, long enough that crossing a neighbour on the way down does nothing.
    timer.current = setTimeout(() => {
      if (!open) pinned.current = false;
      hovered.current = i;
      show(i);
    }, 70);
  };

  const onClick = (i: number) => {
    clearTimeout(timer.current);
    const fromHover = hovered.current === i;
    hovered.current = -1;
    if (open && active === i && !fromHover) return setOpen(false);
    pinned.current = true;
    show(i);
  };

  const onHeaderLeave = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || pinned.current) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(false), 260);
  };

  const onBarKey = (e: KeyboardEvent<HTMLElement>) => {
    const items = [...e.currentTarget.querySelectorAll<HTMLElement>("[data-top]")];
    const at = items.indexOf(document.activeElement as HTMLElement);
    if (at < 0) return;
    const to = {
      ArrowRight: (at + 1) % items.length,
      ArrowLeft: (at - 1 + items.length) % items.length,
      Home: 0,
      End: items.length - 1,
    }[e.key];
    if (to !== undefined) {
      e.preventDefault();
      items[to].focus();
      return;
    }
    const menu = triggers.current.indexOf(items[at] as HTMLButtonElement);
    if (e.key === "ArrowDown" && menu >= 0) {
      e.preventDefault();
      show(menu);
      // The pane stops being inert on the next render.
      requestAnimationFrame(() =>
        requestAnimationFrame(() => panes.current[menu]?.querySelector("a")?.focus()),
      );
    }
  };

  const onPaneKey = (e: KeyboardEvent<HTMLElement>) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const links = [...e.currentTarget.querySelectorAll("a")];
    const next = links.indexOf(document.activeElement as HTMLAnchorElement) + step;
    if (next < 0) triggers.current[active]?.focus();
    else links[Math.min(next, links.length - 1)].focus();
  };

  const trigger = (i: number) => (
    <button
      key={menus[i].id}
      ref={(el) => {
        triggers.current[i] = el;
      }}
      type="button"
      data-top
      className={s.top}
      aria-expanded={open && active === i}
      aria-controls={`mega-${menus[i].id}`}
      onPointerEnter={(e) => onEnter(e, i)}
      onPointerLeave={() => clearTimeout(timer.current)}
      onClick={() => onClick(i)}
      onFocus={(e) => {
        if (!quietFocus.current && e.currentTarget.matches(":focus-visible")) show(i);
      }}
    >
      {menus[i].label}
    </button>
  );

  return (
    <header
      ref={headerRef}
      className={s.header}
      data-open={open}
      onPointerEnter={() => clearTimeout(timer.current)}
      onPointerLeave={onHeaderLeave}
    >
      <nav className={s.bar} aria-label="Main" onKeyDown={onBarKey}>
        <div className={s.side}>{menus.map((m, i) => (m.align ? null : trigger(i)))}</div>
        <a href="#home" className={s.brand}>
          Runo
        </a>
        <div className={`${s.side} ${s.sideEnd}`}>
          {menus.map((m, i) => (m.align ? trigger(i) : null))}
          {plainLinks.map((l) => (
            <a key={l} href={`#${l.toLowerCase()}`} data-top className={s.top}>
              {l}
            </a>
          ))}
          <a href="#search" className={s.icon} aria-label="Search">
            <Search aria-hidden="true" />
          </a>
          <a href="#bag" className={s.icon} aria-label="Bag, empty">
            <ShoppingBag aria-hidden="true" />
          </a>
        </div>
        <span ref={lineRef} className={s.line} aria-hidden="true" />
      </nav>

      <div ref={panelRef} className={s.panel} data-open={open}>
        {menus.map((m, i) => (
          // biome-ignore lint/a11y/noStaticElementInteractions: arrow keys only move focus between the links inside
          <div
            key={m.id}
            id={`mega-${m.id}`}
            ref={(el) => {
              panes.current[i] = el;
            }}
            className={s.pane}
            data-place={i === active ? "on" : i < active ? "before" : "after"}
            inert={!open || i !== active}
            style={{ "--cols": m.categories.length } as CSSProperties}
            onKeyDown={onPaneKey}
          >
            {m.categories.map((c, n) => (
              <div key={c.name} className={s.col} style={{ "--n": n } as CSSProperties}>
                <a href={`#${m.id}-${n}`} className={s.card}>
                  <span className={s.reveal}>
                    {/* biome-ignore lint/performance/noImgElement: remote photo in a copy-paste block */}
                    <img src={c.photo} alt="" />
                    <span className={s.cardName}>{c.name}</span>
                  </span>
                </a>
                <ul className={s.links}>
                  {c.links.map((l) => (
                    <li key={l}>
                      <a href={`#${m.id}-${n}`}>{l}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ))}
      </div>
    </header>
  );
}
