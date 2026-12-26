import { ArrowRight } from "lucide-react";
import { Albert_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { Press } from "./press";
import s from "./wave-cut.module.css";

const albert = Albert_Sans({ subsets: ["latin"] });

const theme = {
  "--hero-paper": "#f9fbf9",
  "--hero-fg": "#0c3341",
  "--hero-muted": "#48636c",
  "--hero-sky": "#f0703a",
  "--hero-glow": "#fbd3b4",
  "--hero-sea": "#7fbcb5",
  "--hero-deep": "#17707a",
  "--hero-line": "#c4d2d3",
  "--hero-accent": "#0c3341",
  "--hero-accent-fg": "#f9fbf9",
  "--font-display": albert.style.fontFamily,
  "--font-body": albert.style.fontFamily,
} as CSSProperties;

const links = ["Courses", "Boats", "Harbour", "Dates"];

export default function WaveCutHero() {
  return (
    <section className={s.root} style={theme} aria-labelledby="wave-cut-title">
      <header className={s.nav}>
        <a href="#top" className={s.brand}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M10.6 2h2.8l3.4 13H7.2z" fill="currentColor" />
            <path
              d="M2 17.5c3.3-1.6 6.7-1.6 10 0s6.7 1.6 10 0V20c-3.3 1.6-6.7 1.6-10 0s-6.7-1.6-10 0z"
              fill="currentColor"
            />
          </svg>
          Outer Buoy
        </a>
        <nav aria-label="Main" className={s.links}>
          {links.map((l) => (
            <a key={l} href={`#${l.toLowerCase()}`}>
              {l}
            </a>
          ))}
        </nav>
        <a href="#book" className={s.call}>
          Book a week
        </a>
      </header>

      <div className={s.print}>
        <picture>
          <source media="(max-width: 40rem)" srcSet="/blocks/wave-cut/print-tall.webp" />
          <source
            media="(max-width: 60rem), (max-aspect-ratio: 1/1)"
            srcSet="/blocks/wave-cut/print-mid.webp"
          />
          <img
            className={s.still}
            src="/blocks/wave-cut/print.webp"
            alt=""
            fetchPriority="high"
            decoding="sync"
          />
        </picture>
        <Press />
        <div className={s.words}>
          <h1 id="wave-cut-title">
            Learn the sea <span>by hand</span>
          </h1>
          <div className={s.pitch}>
            <p>
              Five days on open water, four people to a boat and a skipper who lets you steer. No
              experience needed.
            </p>
            <a href="#dates" className={s.go}>
              See spring dates
              <ArrowRight aria-hidden="true" />
            </a>
          </div>
        </div>
        <svg className={s.kento} viewBox="0 0 40 40" aria-hidden="true">
          <path d="M2 38h36V2" fill="none" stroke="currentColor" strokeWidth="2.5" />
        </svg>
        <span className={s.edge} aria-hidden="true" />
      </div>
    </section>
  );
}
