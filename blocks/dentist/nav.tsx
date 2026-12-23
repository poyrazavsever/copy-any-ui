"use client";

import { useEffect, useState } from "react";
import s from "./dentist.module.css";

const LINKS = [
  ["Treatments", "#treatments"],
  ["Family plan", "#plan"],
  ["Find us", "#visit"],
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
        <svg viewBox="0 0 36 36" aria-hidden="true">
          <rect width="36" height="36" rx="10" />
          <path d="M11 13.5c0-3 2-4.5 4-4.5 1.3 0 2 .8 3 .8s1.7-.8 3-.8c2 0 4 1.5 4 4.5 0 5-1.8 13.5-4 13.5-1.9 0-1.3-6-3-6s-1.1 6-3 6c-2.2 0-4-8.5-4-13.5Z" />
        </svg>
        Halden
      </a>
      <nav id="menu" className={s.nav} data-open={open} aria-label="Main">
        {LINKS.map(([name, href]) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>
            {name}
          </a>
        ))}
      </nav>
      <div className={s.actions}>
        <a className={s.phone} href="tel:+441315550142">
          0131 555 0142
        </a>
        <a className={s.small} href="#visit">
          Book a visit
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
      </div>
    </header>
  );
}
