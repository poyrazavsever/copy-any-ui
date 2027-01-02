"use client";

import { ArrowRight, Menu, X } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { AppWindow } from "./app-window";
import styles from "./inbox-hero.module.css";

const menu = [
  { label: "How it works", href: "#inbox" },
  { label: "Prices", href: "#prices" },
  { label: "Help", href: "#help" },
  { label: "Sign in", href: "#sign-in" },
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
    <>
      <header className={styles.header}>
        <a href="#top" className={styles.logo}>
          Ninepost
        </a>
        <nav id="main-menu" aria-label="Main" className={styles.nav} data-open={menuOpen}>
          {menu.map((item) => (
            <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>
              {item.label}
            </a>
          ))}
        </nav>
        <button
          ref={menuButton}
          type="button"
          className={styles.menuButton}
          aria-expanded={menuOpen}
          aria-controls="main-menu"
          aria-label="Menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X aria-hidden="true" size={24} /> : <Menu aria-hidden="true" size={24} />}
        </button>
      </header>

      <main id="top" className={styles.main}>
        <div className={styles.words}>
          <h1 className={styles.title}>
            <span>Share one inbox.</span> <span>Answer every letter once.</span>
          </h1>
          <div className={styles.offer} id="prices">
            <p>£6 a month for each person. The first 30 days are free, and we ask for no card.</p>
            <Start />
          </div>
        </div>
        <AppWindow />
      </main>
    </>
  );
}

/** The button turns into one field, in the same place and at the same height. */
function Start() {
  const [step, setStep] = useState<"button" | "field" | "sent">("button");
  const field = useRef<HTMLInputElement>(null);
  const sent = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (step === "field") field.current?.focus();
    if (step === "sent") sent.current?.focus();
  }, [step]);

  if (step === "button") {
    return (
      <button type="button" className={styles.start} onClick={() => setStep("field")}>
        Start with your team
        <ArrowRight aria-hidden="true" size={20} strokeWidth={2} />
      </button>
    );
  }

  if (step === "sent") {
    return (
      <p ref={sent} tabIndex={-1} className={styles.sent}>
        Thank you. Look in your inbox for the link.
      </p>
    );
  }

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setStep("sent");
  };

  return (
    <form className={styles.form} onSubmit={submit}>
      <input
        ref={field}
        type="email"
        required
        autoComplete="email"
        aria-label="Your email address"
        placeholder="you@shop.example"
      />
      <button type="submit" aria-label="Send me the link">
        <ArrowRight aria-hidden="true" size={22} strokeWidth={2} />
      </button>
    </form>
  );
}
