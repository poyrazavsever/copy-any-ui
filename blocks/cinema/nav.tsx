"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import s from "./cinema.module.css";

const links = [
  ["Programme", "#week"],
  ["Seats", "#seats"],
  ["The bar", "#bar"],
  ["Membership", "#membership"],
  ["Visit", "#visit"],
];

export function Nav() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const shut = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", shut);
    return () => removeEventListener("keydown", shut);
  }, [open]);

  return (
    <header className={s.nav}>
      <a className={s.brand} href="#top">
        Lampblack
      </a>
      <button
        type="button"
        className={s.menuButton}
        aria-expanded={open}
        aria-controls="cinema-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen(!open)}
      >
        {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
      </button>
      <nav id="cinema-menu" aria-label="Main" className={open ? s.navOpen : ""}>
        {links.map(([name, href]) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>
            {name}
          </a>
        ))}
      </nav>
    </header>
  );
}
