import { M_PLUS_Rounded_1c } from "next/font/google";
import type { CSSProperties } from "react";
import { Cabinet } from "./cabinet";
import { CookieDefs } from "./cookie";
import s from "./cookie-drawers.module.css";
import { Kites } from "./kites";

const sans = M_PLUS_Rounded_1c({ subsets: ["latin"], weight: ["500", "800"] });

const theme = {
  "--sec-bg": "#cadff0",
  "--sec-fg": "#3f1d3d",
  "--sec-muted": "#5e4562",
  "--sec-accent": "#3f1d3d",
  "--sec-accent-fg": "#fff8e4",
  "--sec-butter": "#f8dc82",
  "--sec-butter-light": "#fdeaa9",
  "--sec-butter-deep": "#e4bb52",
  "--sec-inside": "#c99a3a",
  "--sec-card": "#fffdf6",
  "--sec-shade": "#4a2440",
  "--sec-sky": "#a9c9e2",
  "--sec-sky-light": "#e2eef8",
  "--sec-sky-deep": "#7fabcd",
  "--sec-coral": "#ef7559",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function CookieDrawersSection() {
  return (
    <section className={s.root} style={theme} aria-label="Kite shop with cookie consent">
      <CookieDefs />
      <Kites />
      <header className={s.top}>
        <a href="#kites">Halfway Up</a>
        <nav aria-label="Shop">
          <a href="#kites">Kites</a>
          <a href="#repairs">Repairs</a>
          <a href="#wind">Wind today</a>
        </nav>
      </header>
      <div className={s.shop} id="kites">
        <h1>Kites for hardly any wind</h1>
        <p>Paper, ash and forty metres of line. Made to fly on a slow Sunday.</p>
      </div>
      <Cabinet />
    </section>
  );
}
