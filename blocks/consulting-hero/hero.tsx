"use client";

import { ArrowRight, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import styles from "./consulting-hero.module.css";
import { phone, questions } from "./questions";
import { TalkDialog } from "./talk-dialog";

const menu = [
  { label: "How we work", href: "#how-we-work" },
  { label: "Families", href: "#families" },
  { label: "Our advisers", href: "#advisers" },
  { label: "Fees", href: "#fees" },
];

export function Hero() {
  const [picked, setPicked] = useState(questions[0]);
  const [menuOpen, setMenuOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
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
          Hollin &amp; Sade
        </a>
        <nav id="main-menu" aria-label="Main" className={styles.nav} data-open={menuOpen}>
          {menu.map((item) => (
            <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>
              {item.label}
            </a>
          ))}
        </nav>
        <a href={phone.href} className={styles.phone}>
          {phone.label}
        </a>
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
        <div className={styles.photo}>
          {/* biome-ignore lint/performance/noImgElement: a plain image, so the block needs no image config */}
          <img
            src="/blocks/consulting-hero/bench.webp"
            alt="An empty stone bench in a quiet hall, crossed by broad bands of sunlight"
            width={2000}
            height={1150}
            fetchPriority="high"
          />
        </div>

        <div className={styles.words}>
          <h1 className={styles.sentence}>
            <span className={styles.first}>Hand on the family firm.</span>{" "}
            <span className={styles.second} aria-live="polite">
              <span key={picked.id} className={styles.line}>
                {picked.line}
              </span>
              {/* the other lines keep the space, so nothing below moves */}
              {questions.map((q) => (
                <span key={q.id} className={styles.ghost} aria-hidden="true">
                  {q.line}
                </span>
              ))}
            </span>
          </h1>
          <button
            type="button"
            className={styles.button}
            onClick={() => dialog.current?.showModal()}
          >
            {picked.button}
            <ArrowRight aria-hidden="true" size={20} strokeWidth={1.75} />
          </button>
        </div>

        <fieldset className={styles.questions}>
          <legend className={styles.hidden}>What would you like to settle first?</legend>
          {questions.map((q) => (
            <label key={q.id} className={styles.question}>
              <input
                type="radio"
                name="first-question"
                value={q.id}
                checked={q.id === picked.id}
                onChange={() => setPicked(q)}
              />
              <span className={styles.ask}>{q.ask}</span>
              <span className={styles.hint}>{q.hint}</span>
            </label>
          ))}
        </fieldset>
      </main>

      <TalkDialog ref={dialog} question={picked} />
    </>
  );
}
