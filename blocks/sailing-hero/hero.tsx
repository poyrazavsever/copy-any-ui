"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { phone } from "./fleet";
import styles from "./sailing-hero.module.css";
import { Scene } from "./scene";
import { SearchBar } from "./search";

const menu = [
  { label: "Our boats", href: "#boats" },
  { label: "Where to sail", href: "#routes" },
  { label: "The skippers", href: "#skippers" },
  { label: "Learn to sail", href: "#learn" },
];

export function Hero() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const close = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenuOpen(false);
      menuButton.current?.focus();
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [menuOpen]);

  return (
    <div id="top" className={styles.hero}>
      <header className={styles.header}>
        <a href="#top" className={styles.logo}>
          Fennimore Sailing
        </a>
        <nav id="sail-menu" aria-label="Main" className={styles.nav} data-open={menuOpen}>
          {menu.map((item) => (
            <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>
              {item.label}
            </a>
          ))}
          <a href={phone.href} className={styles.phone}>
            {phone.label}
          </a>
        </nav>
        <button
          ref={menuButton}
          type="button"
          className={styles.menuButton}
          aria-expanded={menuOpen}
          aria-controls="sail-menu"
          aria-label="Menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X aria-hidden="true" size={24} /> : <Menu aria-hidden="true" size={24} />}
        </button>
      </header>

      <main className={styles.main}>
        <div className={styles.words}>
          <h1>
            Take a week. <span>Let the wind plan it.</span>
          </h1>
          <p>
            Nine boats in Carrow Haven, looked after by one family. Take the helm yourself, or bring
            one of our skippers.
          </p>
        </div>
        <SearchBar />
      </main>

      <Scene />
    </div>
  );
}
