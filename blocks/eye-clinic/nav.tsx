"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import s from "./eye-clinic.module.css";

const LINKS = [
  ["#reasons", "Why come"],
  ["#visit", "Your visit"],
  ["#compare", "Treatments"],
  ["#children", "Children"],
  ["#prices", "Prices"],
  ["#urgent", "Urgent"],
];

export function Nav() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    addEventListener("keydown", close);
    return () => removeEventListener("keydown", close);
  }, [open]);

  return (
    <header className={s.header}>
      <a className={s.brand} href="#top">
        Otterhead Eyes
      </a>
      <nav id="eye-menu" className={s.nav} aria-label="Main" data-open={open || undefined}>
        {LINKS.map(([href, label]) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
      </nav>
      <a className={s.navBook} href="#book">
        Book<span> a visit</span>
      </a>
      <button
        type="button"
        className={s.menuButton}
        aria-expanded={open}
        aria-controls="eye-menu"
        aria-label={open ? "Close the menu" : "Open the menu"}
        onClick={() => setOpen(!open)}
      >
        {open ? <X aria-hidden="true" size={24} /> : <Menu aria-hidden="true" size={24} />}
      </button>
    </header>
  );
}
