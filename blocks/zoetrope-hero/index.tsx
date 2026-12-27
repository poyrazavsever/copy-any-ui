import { Gasoek_One, Rethink_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { Spin } from "./spin";
import s from "./zoetrope-hero.module.css";

const display = Gasoek_One({ subsets: ["latin"], weight: "400" });
const body = Rethink_Sans({ subsets: ["latin"], weight: ["500", "600", "700"] });

const theme = {
  "--hero-bg": "#54c53f",
  "--hero-fg": "#2a0f33",
  "--hero-muted": "#2a0f33",
  "--hero-accent": "#2a0f33",
  "--hero-accent-fg": "#fff3dc",
  "--hero-drum": "#3a1546",
  "--hero-drum-deep": "#23092c",
  "--hero-drum-light": "#6b2f7c",
  "--hero-paper": "#fff3dc",
  "--hero-coral": "#ff5a43",
  "--hero-coral-deep": "#cb3a37",
  "--hero-ink": "#2a0f33",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function ZoetropeHero() {
  return (
    <section className={s.root} style={theme} id="top" aria-labelledby="sixteens-title">
      <header className={s.header}>
        <a href="#top" className={s.brand}>
          Sixteens
        </a>
        <nav aria-label="Main">
          <a href="#films">Films</a>
          <a href="#titles">Titles</a>
          <a href="#script" className={s.cta}>
            Send a script
          </a>
        </nav>
      </header>
      <h1 id="sixteens-title">Nothing here moves</h1>
      <Spin />
    </section>
  );
}
