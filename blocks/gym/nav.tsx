"use client";

import { useEffect, useState } from "react";
import s from "./gym.module.css";
import { useAnchors } from "./use-anchors";

const LINKS = [
  ["Classes", "#classes"],
  ["Prices", "#load"],
  ["Journal", "#journal"],
  ["Find us", "#visit"],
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
      <a className={s.logo} href="#top" aria-label="Tare, back to top">
        <Mark />
      </a>
      <nav id="gym-nav" className={s.nav} aria-label="Main">
        {LINKS.map(([label, href]) => (
          <a key={href} href={href}>
            {label}
          </a>
        ))}
      </nav>
      <a className={s.navCta} href="#first">
        First session
      </a>
      <button
        type="button"
        className={s.burger}
        aria-expanded={open}
        aria-controls="gym-nav"
        onClick={() => setOpen((v) => !v)}
      >
        {open ? "Close" : "Menu"}
      </button>
    </header>
  );
}

/** Wordmark: the name is the bar, loaded with a big and a small plate on each side. */
export function Mark() {
  return (
    <span className={s.mark}>
      <i />
      <i />
      <b>tare</b>
      <i />
      <i />
    </span>
  );
}
