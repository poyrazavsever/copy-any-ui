"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import s from "./kindergarten.module.css";

const links = [
  ["The day", "#day"],
  ["Rooms", "#rooms"],
  ["People", "#people"],
  ["Fees", "#fees"],
  ["Book a visit", "#visit"],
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
      <a className={s.brand} href="#top">
        <svg viewBox="0 0 34 24" aria-hidden="true">
          <path className={s.markRoof} d="M17 0 31 10H3Z" />
          <rect className={s.markPlank} y="12" width="34" height="5" rx="1" />
          <rect className={s.markCube} x="4" y="19" width="5" height="5" rx="1" />
          <rect className={s.markCube} x="25" y="19" width="5" height="5" rx="1" />
        </svg>
        Little Plank
      </a>
      <nav id="plank-nav" className={s.nav} data-open={open} aria-label="Main">
        {links.map(([label, href]) => (
          <a
            key={href}
            className={href === "#visit" ? s.navVisit : undefined}
            href={href}
            onClick={() => setOpen(false)}
          >
            {label}
          </a>
        ))}
      </nav>
      <a className={s.button} href="#visit">
        Book a visit
      </a>
      <button
        type="button"
        className={s.menu}
        aria-expanded={open}
        aria-controls="plank-nav"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen(!open)}
      >
        {open ? <X aria-hidden /> : <Menu aria-hidden />}
      </button>
    </header>
  );
}
