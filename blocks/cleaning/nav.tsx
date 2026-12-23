"use client";

import { useEffect, useState } from "react";
import s from "./cleaning.module.css";

const LINKS = [
  ["Cleans", "#cleans"],
  ["Prices", "#price"],
  ["The difference", "#difference"],
  ["Contact", "#contact"],
] as const;

export function Nav() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    addEventListener("keydown", close);
    return () => removeEventListener("keydown", close);
  }, [open]);
  return (
    <header className={s.header}>
      <a href="#top" className={s.logo}>
        <svg viewBox="0 0 60 60" aria-hidden="true">
          <rect width="60" height="60" rx="17" />
          <path d="M9 25h19l-3 21a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2ZM32 25h19l-3 21a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2Z" />
          <path d="M10 25c0-13 17-13 17 0M33 25c0-13 17-13 17 0" />
        </svg>
        <span>
          Two Buckets
          <small>Home cleaning</small>
        </span>
      </a>
      <nav id="menu" className={s.nav} data-open={open} aria-label="Main">
        {LINKS.map(([name, href]) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>
            {name}
          </a>
        ))}
      </nav>
      <a className={s.book} href="#price">
        Book a clean
      </a>
      <button
        type="button"
        className={s.burger}
        aria-expanded={open}
        aria-controls="menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen(!open)}
      >
        <i />
        <i />
      </button>
    </header>
  );
}
