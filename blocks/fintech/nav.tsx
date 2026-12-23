"use client";

import { useEffect, useState } from "react";
import s from "./fintech.module.css";

const links = [
  ["#services", "What it does"],
  ["#accounts", "Accounts"],
  ["#control", "Control"],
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
      <nav className={s.nav} data-open={open || undefined} id="tessel-nav" aria-label="Main">
        {links.map(([href, label]) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
      </nav>
      <a href="#order" className={s.pill}>
        Open an account
      </a>
      <button
        type="button"
        className={s.burger}
        aria-expanded={open}
        aria-controls="tessel-nav"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen(!open)}
      >
        <i />
        <i />
      </button>
    </>
  );
}
