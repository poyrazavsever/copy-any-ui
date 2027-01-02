"use client";

import { Menu, Phone, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import styles from "./building-hero.module.css";
import { firm, jobs } from "./jobs";
import { PriceDialog } from "./price-dialog";
import { Wall } from "./wall";

const menu = [
  { label: "Our work", href: "#work" },
  { label: "How we price", href: "#prices" },
  { label: "The family", href: "#family" },
];

export function Hero() {
  const [job, setJob] = useState(jobs[0]);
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
          {firm.name}
        </a>
        <nav id="main-menu" aria-label="Main" className={styles.nav} data-open={menuOpen}>
          {menu.map((item) => (
            <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>
              {item.label}
            </a>
          ))}
        </nav>
        <a href={firm.tel} className={styles.phone} aria-label={`Call ${firm.phone}`}>
          <Phone aria-hidden="true" size={19} strokeWidth={2} />
          <span>{firm.phone}</span>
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
        <div className={styles.words}>
          <h1 className={styles.title}>
            <span>More house,</span> <span>same street.</span>
          </h1>
          <p className={styles.lead}>
            We are a family of builders in Stanbeck. Whoever prices your job is on site until it is
            done.
          </p>
          <fieldset className={styles.choice}>
            <legend className={styles.hidden}>What would you like built?</legend>
            {jobs.map((j) => (
              <label key={j.id} className={styles.option}>
                <input
                  type="radio"
                  name="job"
                  value={j.id}
                  checked={j.id === job.id}
                  onChange={() => setJob(j)}
                />
                <span>{j.name}</span>
              </label>
            ))}
          </fieldset>
        </div>

        <Wall job={job} />

        <div className={styles.offer}>
          <dl className={styles.facts} aria-live="polite">
            <div>
              <dt>Usual price</dt>
              <dd>{job.price}</dd>
            </div>
            <div>
              <dt>Weeks on site</dt>
              <dd>{job.weeks}</dd>
            </div>
          </dl>
          <p className={styles.covers}>{job.covers}</p>
          <button
            type="button"
            className={styles.button}
            onClick={() => dialog.current?.showModal()}
          >
            Ask for a price
          </button>
        </div>
      </main>

      <PriceDialog ref={dialog} job={job} />
    </>
  );
}
