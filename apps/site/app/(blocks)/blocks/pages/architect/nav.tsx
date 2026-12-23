"use client";

import { useEffect, useState } from "react";
import s from "./architect.module.css";

const links = [
  ["Works", "#works"],
  ["Daylight", "#daylight"],
  ["Commission", "#commission"],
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
      <nav id="orsa-nav" className={s.nav} data-open={open} aria-label="Main">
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
        aria-controls="orsa-nav"
        onClick={() => setOpen(!open)}
      >
        {open ? "Close" : "Menu"}
      </button>
    </>
  );
}
