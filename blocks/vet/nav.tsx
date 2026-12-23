"use client";

import { useEffect, useState } from "react";
import s from "./vet.module.css";

const LINKS = [
  ["First visit", "#first"],
  ["Services", "#services"],
  ["Waiting rooms", "#rooms"],
  ["Our vets", "#vets"],
  ["Questions", "#asks"],
] as const;

export function Logo() {
  return (
    <a href="#top" className={s.logo}>
      <svg viewBox="0 0 44 44" aria-hidden="true">
        <rect width="44" height="44" rx="11" />
        <path d="M13 34V17c0-7 3-9 4.5-9S20 11 20 17v3h4v-3c0-6 1-9 2.5-9S31 10 31 17v17M13 27c0-5 4-7 9-7s9 2 9 7-3 8-9 8-9-3-9-8Z" />
        <circle cx="18.5" cy="26.5" r="1.2" />
        <circle cx="25.5" cy="26.5" r="1.2" />
      </svg>
      <span>
        Heel
        <br />& Hay
      </span>
    </a>
  );
}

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
      <Logo />
      <nav id="menu" className={s.nav} data-open={open} aria-label="Main">
        {LINKS.map(([name, href]) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>
            {name}
          </a>
        ))}
      </nav>
      <a className={s.pill} href="#visit">
        Ask for a visit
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
