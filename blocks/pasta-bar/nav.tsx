"use client";

import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Wordmark } from "./holes";
import s from "./pasta-bar.module.css";

const links = [
  ["Shapes", "#shapes"],
  ["Build a bowl", "#bowl"],
  ["Today", "#board"],
  ["Timer", "#timer"],
  ["Hours", "#hours"],
];

export function Nav() {
  const [open, setOpen] = useState(false);
  return (
    <header className={s.nav} data-open={open}>
      <a href="#top" className={s.logo} aria-label="Foro, back to the top">
        <Wordmark />
      </a>
      <nav aria-label="Main" id="foro-menu">
        {links.map(([name, href]) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>
            {name}
          </a>
        ))}
      </nav>
      <a href="#stools" className={s.button}>
        Book a stool
      </a>
      <button
        type="button"
        className={s.menu}
        aria-expanded={open}
        aria-controls="foro-menu"
        aria-label={open ? "Close the menu" : "Open the menu"}
        onClick={() => setOpen(!open)}
      >
        {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
      </button>
    </header>
  );
}
