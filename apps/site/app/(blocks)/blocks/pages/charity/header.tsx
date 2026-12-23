"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import s from "./charity.module.css";

const links = [
  ["What we do", "#work"],
  ["History", "#history"],
  ["Villages", "#villages"],
  ["Report a well", "#report"],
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
      <a href="#top" className={s.logo}>
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <circle cx="16" cy="16" r="13" />
          <path d="M3 16h26M16 3v26" />
          <circle cx="16" cy="16" r="4.5" data-hub />
        </svg>
        Wellmend
      </a>
      <nav id="well-nav" aria-label="Main" data-open={open || undefined}>
        {links.map(([label, href]) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
      </nav>
      <a href="#give" className={s.giveLink}>
        Give a part
      </a>
      <button
        type="button"
        className={s.menu}
        aria-expanded={open}
        aria-controls="well-nav"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((o) => !o)}
      >
        {open ? <X /> : <Menu />}
      </button>
    </header>
  );
}
