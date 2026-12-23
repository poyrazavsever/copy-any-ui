"use client";

import { useEffect, useRef, useState } from "react";
import s from "./hotel.module.css";
import { useAnchors } from "./use-anchors";

const LINKS = [
  ["The house", "#house"],
  ["Rooms", "#rooms"],
  ["Your stay", "#stay"],
  ["Getting here", "#shore"],
] as const;

export function Nav() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  useAnchors(setOpen);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={s.header} data-open={open}>
      <button
        ref={toggle}
        type="button"
        className={s.menu}
        aria-expanded={open}
        aria-controls="hotel-nav"
        onClick={() => setOpen((v) => !v)}
      >
        <i aria-hidden />
        {open ? "Close" : "Menu"}
      </button>
      <a className={s.brand} href="#top">
        Tarne Hotel
      </a>
      <a className={s.headLink} href="#rooms">
        Our rooms
      </a>
      <a className={s.book} href="#stay">
        Book now
      </a>
      <nav id="hotel-nav" className={s.overlay} aria-label="Main" inert={!open}>
        {LINKS.map(([text, href]) => (
          <a key={href} href={href}>
            {text}
          </a>
        ))}
      </nav>
    </header>
  );
}
