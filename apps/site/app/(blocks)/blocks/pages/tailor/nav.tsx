"use client";

import { useEffect, useState } from "react";
import s from "./tailor.module.css";

const links = [
  ["The jacket", "#board"],
  ["The cloth", "#cloth"],
  ["The wardrobe", "#wardrobe"],
  ["Fittings", "#fittings"],
];

export function Header() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [open]);

  return (
    <header className={s.header} data-open={open || undefined}>
      <a className={s.logo} href="#top" aria-label="Ormeley Tailors, back to top">
        <small>TAILORS</small>
        ORMELEY
      </a>
      <button
        type="button"
        className={s.burger}
        aria-expanded={open}
        aria-controls="tailor-nav"
        onClick={() => setOpen(!open)}
      >
        {open ? "Close" : "Menu"}
      </button>
      <nav id="tailor-nav" className={s.nav} aria-label="Main">
        {links.map(([label, href]) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
      </nav>
    </header>
  );
}
