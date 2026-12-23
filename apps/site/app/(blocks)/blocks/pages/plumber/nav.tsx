"use client";

import { useEffect, useState } from "react";
import { BookLink } from "./booking";
import s from "./plumber.module.css";

const links = [
  ["Services", "#services"],
  ["Jobs", "#jobs"],
  ["How it goes", "#steps"],
  ["Who we are", "#about"],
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
      <a href="#top" className={s.logo} aria-label="Ferrow Plumbing, back to top">
        Ferrow
      </a>
      <nav id="plumber-nav" aria-label="Main">
        {links.map(([label, href]) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
      </nav>
      <BookLink className={s.copper}>Book a visit</BookLink>
      <button
        type="button"
        className={s.menu}
        aria-expanded={open}
        aria-controls="plumber-nav"
        onClick={() => setOpen(!open)}
      >
        {open ? "Close" : "Menu"}
      </button>
    </header>
  );
}
