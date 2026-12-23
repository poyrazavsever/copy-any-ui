"use client";

import { ArrowLeft, ChevronRight, Menu, ShoppingBag, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { menus, plainLinks } from "./data";
import s from "./drill-menu.module.css";

/** Phone version: three levels on one track. Going deeper slides left, going back slides right. */
export function DrillMenu() {
  const [open, setOpen] = useState(true);
  const [level, setLevel] = useState(0);
  // Kept after going back, so the level sliding out does not lose its content.
  const [item, setItem] = useState(0);
  const [cat, setCat] = useState(0);
  const root = useRef<HTMLElement>(null);
  const levels = useRef<(HTMLDivElement | null)[]>([]);

  const go = (to: number) => {
    setLevel(to);
    requestAnimationFrame(() =>
      requestAnimationFrame(() =>
        levels.current[to]?.querySelector<HTMLElement>("button, a")?.focus({ preventScroll: true }),
      ),
    );
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !root.current?.offsetParent) return;
      if (level > 0) setLevel(level - 1);
      else setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, level]);

  const menu = menus[item];
  const category = menu.categories[Math.min(cat, menu.categories.length - 1)];
  const place = (i: number) => (i === level ? "on" : i < level ? "before" : "after");

  return (
    <header ref={root} className={s.header}>
      <div className={s.bar}>
        <button
          type="button"
          className={s.icon}
          aria-expanded={open}
          aria-controls="drill"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => {
            setOpen(!open);
            setLevel(0);
          }}
        >
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
        <a href="#home" className={s.brand}>
          Runo
        </a>
        <a href="#bag" className={s.icon} aria-label="Bag, empty">
          <ShoppingBag aria-hidden="true" />
        </a>
      </div>

      <nav id="drill" className={s.sheet} aria-label="Main" data-open={open} inert={!open}>
        <div
          ref={(el) => {
            levels.current[0] = el;
          }}
          className={s.level}
          data-place={place(0)}
          inert={level !== 0}
        >
          <ul className={s.big}>
            {menus.map((m, i) => (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => {
                    setItem(i);
                    go(1);
                  }}
                >
                  {m.label}
                  <ChevronRight aria-hidden="true" />
                </button>
              </li>
            ))}
            {plainLinks.map((l) => (
              <li key={l}>
                <a href={`#${l.toLowerCase()}`}>{l}</a>
              </li>
            ))}
          </ul>
        </div>

        <div
          ref={(el) => {
            levels.current[1] = el;
          }}
          className={s.level}
          data-place={place(1)}
          inert={level !== 1}
        >
          <button type="button" className={s.back} onClick={() => go(0)}>
            <ArrowLeft aria-hidden="true" />
            {menu.label}
          </button>
          <ul className={s.tiles}>
            {menu.categories.map((c, i) => (
              <li key={c.name}>
                <button
                  type="button"
                  onClick={() => {
                    setCat(i);
                    go(2);
                  }}
                >
                  {/* biome-ignore lint/performance/noImgElement: remote photo in a copy-paste block */}
                  <img src={c.photo} alt="" />
                  <span>{c.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div
          ref={(el) => {
            levels.current[2] = el;
          }}
          className={s.level}
          data-place={place(2)}
          inert={level !== 2}
        >
          <button type="button" className={s.back} onClick={() => go(1)}>
            <ArrowLeft aria-hidden="true" />
            {category.name}
          </button>
          <ul className={s.big}>
            {category.links.map((l) => (
              <li key={l}>
                <a href={`#${menu.id}`}>{l}</a>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </header>
  );
}
