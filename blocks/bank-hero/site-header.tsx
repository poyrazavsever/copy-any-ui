"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import styles from "./bank-hero.module.css";
import { bank } from "./cards";

const links = [
  { label: "Cards", href: "#cards" },
  { label: "Savings", href: "#savings" },
  { label: "Help", href: "#help" },
  { label: "Sign in", href: "#sign-in" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  return (
    <header className={styles.header}>
      <a href="#top" className={styles.logo}>
        <svg viewBox="-17 -17 40 38" aria-hidden="true">
          <path d="M-17 0 A17 17 0 0 1 17 0 Z" />
          <path d="M-11 4 H23 A17 17 0 0 1 -11 4 Z" />
        </svg>
        {bank}
      </a>
      <button
        ref={button}
        type="button"
        className={styles.menuButton}
        aria-expanded={open}
        aria-controls="bank-menu"
        aria-label="Menu"
        onClick={() => setOpen((was) => !was)}
      >
        {open ? <X aria-hidden="true" size={26} /> : <Menu aria-hidden="true" size={26} />}
      </button>
      <nav id="bank-menu" aria-label="Main" className={styles.nav} data-open={open}>
        {links.map((link) => (
          <a key={link.href} href={link.href} onClick={() => setOpen(false)}>
            {link.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
