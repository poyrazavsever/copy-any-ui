"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import s from "./ski-resort.module.css";

const LINKS = [
  ["#mountain", "Mountain"],
  ["#school", "Ski school"],
  ["#hire", "Hire"],
  ["#eat", "Eat"],
  ["#travel", "Getting here"],
] as const;

export function Header() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    addEventListener("keydown", close);
    return () => removeEventListener("keydown", close);
  }, [open]);

  return (
    <header className={s.header} data-open={open}>
      <a className={s.brand} href="#top">
        Veltenalp
      </a>
      <nav id="ski-nav" className={s.nav} aria-label="Main">
        {LINKS.map(([href, label]) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
      </nav>
      <a className={s.navPass} href="#passes">
        Passes
      </a>
      <button
        type="button"
        className={s.burger}
        aria-expanded={open}
        aria-controls="ski-nav"
        aria-label={open ? "Close the menu" : "Open the menu"}
        onClick={() => setOpen(!open)}
      >
        {open ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
      </button>
    </header>
  );
}
