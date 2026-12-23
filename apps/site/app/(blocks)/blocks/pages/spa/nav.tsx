"use client";

import { useEffect, useState } from "react";
import s from "./spa.module.css";
import { useAnchors } from "./use-anchors";

const LINKS = [
  ["Practice", "#practice"],
  ["The room", "#room"],
  ["Prices", "#prices"],
] as const;

export function Nav() {
  const [open, setOpen] = useState(false);
  useAnchors(setOpen);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={s.header} data-open={open}>
      <button
        type="button"
        className={s.burger}
        aria-expanded={open}
        aria-controls="spa-nav"
        onClick={() => setOpen((v) => !v)}
      >
        {open ? "Close" : "Menu"}
      </button>
      <nav id="spa-nav" className={s.nav} aria-label="Main">
        {LINKS.map(([label, href]) => (
          <a key={href} href={href}>
            {label}
          </a>
        ))}
      </nav>
      <a className={s.logo} href="#top" aria-label="ebb, back to top">
        ebb
      </a>
      <a className={s.navCta} href="#week">
        Book a mat
      </a>
    </header>
  );
}
