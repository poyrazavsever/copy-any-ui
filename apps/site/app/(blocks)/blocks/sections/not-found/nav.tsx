"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import s from "./not-found.module.css";

const links = ["Work", "Studio", "Journal", "Shop"];

export function Nav() {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    const onDown = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    addEventListener("keydown", onKey);
    addEventListener("pointerdown", onDown);
    return () => {
      removeEventListener("keydown", onKey);
      removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <header className={s.bar}>
      <nav ref={box} aria-label="Main" className={s.menu} data-open={open}>
        <button
          ref={button}
          type="button"
          className={s.pill}
          aria-expanded={open}
          aria-controls="not-found-menu"
          onClick={() => setOpen(!open)}
        >
          <span className={s.icon} aria-hidden="true" />
          Menu
        </button>
        <ul id="not-found-menu" inert={!open}>
          {links.map((link, i) => (
            <li key={link} style={{ "--i": i } as CSSProperties}>
              <a href={`#${link.toLowerCase()}`} className={s.pill} onClick={() => setOpen(false)}>
                {link}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <a href="#home" className={s.brand} aria-label="Oddly Even, home">
        Oddly Even
      </a>
      <a href="mailto:hello@oddlyeven.example" className={s.pill}>
        Contact
      </a>
    </header>
  );
}
