"use client";

import { Menu, X } from "lucide-react";
import { useState } from "react";
import s from "./climbing-gym.module.css";

const LINKS = [
  ["Routes", "#routes"],
  ["First visit", "#first"],
  ["Courses", "#courses"],
  ["Prices", "#prices"],
  ["Kids", "#kids"],
  ["Hours", "#hours"],
] as const;

export function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className={s.header} data-open={open ? "" : undefined}>
      <a className={s.logo} href="#top">
        Halfpad
      </a>
      <button
        type="button"
        className={s.menuButton}
        aria-expanded={open}
        aria-controls="halfpad-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen(!open)}
      >
        {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
      </button>
      <nav id="halfpad-menu" aria-label="Page">
        {LINKS.map(([name, href]) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>
            {name}
          </a>
        ))}
      </nav>
    </header>
  );
}
