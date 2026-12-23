"use client";

import { useEffect, useState } from "react";
import s from "./garage.module.css";
import { Slope } from "./shapes";

const links = [
  ["Workshop", "#workshop"],
  ["Torque", "#torque"],
  ["Fleets", "#fleets"],
  ["Prices", "#prices"],
];

export function Header() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [open]);
  return (
    <header className={s.header} data-open={open || undefined}>
      <a href="#top" className={s.logo} aria-label="Kerbline, back to top">
        Kerb<span>line</span>
      </a>
      <nav id="garage-nav" aria-label="Main">
        {links.map(([label, href]) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
        <a className={s.navCall} href="tel:+441145550162">
          0114 555 0162
        </a>
      </nav>
      <div className={s.corner}>
        <Slope />
        <div>
          <a href="tel:+441145550162">0114 555 0162</a>
          <a className={s.dark} href="#contact">
            Call me back
          </a>
          <button
            type="button"
            className={s.dark}
            aria-expanded={open}
            aria-controls="garage-nav"
            onClick={() => setOpen(!open)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>
    </header>
  );
}
