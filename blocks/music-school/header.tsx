"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import s from "./music-school.module.css";

const links = [
  ["Instruments", "#instruments"],
  ["Teachers", "#teachers"],
  ["Trial lesson", "#trial"],
  ["Prices", "#prices"],
  ["Concert", "#concert"],
  ["Visit", "#visit"],
];

export function Header() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", close);
    return () => removeEventListener("keydown", close);
  }, [open]);
  return (
    <header className={s.header}>
      <a className={s.brand} href="#top">
        Lefthand Lane
      </a>
      <nav aria-label="Page" id="page-links" data-open={open || undefined}>
        {links.map(([name, href]) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>
            {name}
          </a>
        ))}
      </nav>
      <button
        type="button"
        className={s.menu}
        aria-expanded={open}
        aria-controls="page-links"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen(!open)}
      >
        {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
      </button>
    </header>
  );
}
