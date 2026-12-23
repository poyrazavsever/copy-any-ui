"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import s from "./law.module.css";

const links = [
  ["What we handle", "#handle"],
  ["The first hour", "#hour"],
  ["Fees", "#fees"],
  ["Lawyers", "#lawyers"],
];

export function Header() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [open]);

  return (
    <header className={s.header}>
      <a href="#top" className={s.logoTab}>
        <svg viewBox="0 0 34 34" aria-hidden="true">
          <path d="M17 3v27M10 31h14M5 10h24M5 10 1 21h8zM29 10l-4 11h8z" />
          <path d="M1 21a4 4 0 0 0 8 0zM25 21a4 4 0 0 0 8 0z" data-fill />
        </svg>
        <span>
          Hollis <small>&amp; Marsh</small>
        </span>
      </a>
      <nav id="law-nav" aria-label="Main" data-open={open || undefined}>
        {links.map(([label, href]) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
      </nav>
      <button
        type="button"
        className={s.menu}
        aria-expanded={open}
        aria-controls="law-nav"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((o) => !o)}
      >
        {open ? <X /> : <Menu />}
      </button>
      <a href="#ask" className={s.writeTab}>
        Ask a lawyer
      </a>
    </header>
  );
}
