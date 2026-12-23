"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import s from "./barber.module.css";

const links = [
  ["Services", "#services"],
  ["Tools", "#tools"],
  ["Visit", "#visit"],
];

export function Nav() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", close);
    return () => removeEventListener("keydown", close);
  }, [open]);

  return (
    <>
      <nav id="barber-nav" className={s.nav} data-open={open} aria-label="Main">
        {links.map(([label, href]) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
      </nav>
      <a className={`${s.button} ${s.small}`} href="#booking">
        Book now
      </a>
      <button
        type="button"
        className={s.menuButton}
        aria-expanded={open}
        aria-controls="barber-nav"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen(!open)}
      >
        {open ? <X aria-hidden /> : <Menu aria-hidden />}
      </button>
    </>
  );
}
