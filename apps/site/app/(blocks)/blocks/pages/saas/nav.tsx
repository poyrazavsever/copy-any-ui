"use client";

import { useEffect, useState } from "react";
import s from "./saas.module.css";

const links = [
  ["#office", "Why"],
  ["#price", "Price"],
  ["#questions", "Questions"],
];

export function Nav() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open]);
  return (
    <>
      <nav id="gatepost-nav" className={s.nav} data-open={open || undefined} aria-label="Main">
        {links.map(([href, label]) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
      </nav>
      <a href="#start" className={s.signUp}>
        Sign up
      </a>
      <button
        type="button"
        className={s.burger}
        aria-expanded={open}
        aria-controls="gatepost-nav"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen(!open)}
      >
        <i />
        <i />
      </button>
    </>
  );
}
