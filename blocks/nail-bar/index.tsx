import { Outfit, Unbounded } from "next/font/google";
import type { CSSProperties } from "react";
import { Aftercare } from "./aftercare";
import { Booking, Dock, Team } from "./booking";
import { Hero } from "./hero";
import { LookProvider } from "./look-context";
import s from "./nail-bar.module.css";
import { Prices } from "./prices";
import { DAYS } from "./studio";
import { Wall } from "./wall";

const display = Unbounded({ subsets: ["latin"] });
const body = Outfit({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#ffe4d6",
  "--sec-fg": "#9c0826",
  "--sec-muted": "#8b3442",
  "--sec-accent": "#b80a2e",
  "--sec-accent-fg": "#fff3ec",
  "--sec-accent-deep": "#8f0622",
  "--sec-second": "#d5c5fb",
  "--sec-second-deep": "#c2adf6",
  "--sec-ink": "#43040f",
  "--sec-line": "rgba(156, 8, 38, 0.24)",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function NailBarPage() {
  return (
    <LookProvider>
      <div className={s.root} style={theme}>
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Ten Little
          </a>
          <nav aria-label="Main">
            <a href="#prices">Prices</a>
            <a href="#colours">Colours</a>
            <a href="#aftercare">Aftercare</a>
            <a href="#team">Team</a>
            <a href="#book">Book</a>
          </nav>
        </header>
        <main>
          <Hero />
          <Prices />
          <Wall />
          <Aftercare />
          <section className={s.clean} aria-labelledby="clean-title">
            <h2 id="clean-title">How we keep it clean</h2>
            <ul>
              <li>
                <strong>1 file</strong>
                <p>A new one for every person. It goes home with you.</p>
              </li>
              <li>
                <strong>134 °C</strong>
                <p>Metal tools are washed, then steam sterilised, then sealed until your visit.</p>
              </li>
              <li>
                <strong>2 gloves</strong>
                <p>A fresh pair for every visit, and a fresh towel under your hands.</p>
              </li>
            </ul>
          </section>
          <Team />
          <Booking />
        </main>
        <footer className={s.footer}>
          <address>
            14 Quill Street
            <br />
            Pennyford
          </address>
          <dl>
            <div>
              <dt>Monday</dt>
              <dd>closed</dd>
            </div>
            {DAYS.map((d) => (
              <div key={d.id}>
                <dt>{d.name}</dt>
                <dd>
                  {d.open}:00 to {d.close}:00
                </dd>
              </div>
            ))}
          </dl>
          <p>
            <a href="tel:+441632960233">01632 960233</a>
            <a href="mailto:hello@tenlittle.example">hello@tenlittle.example</a>
            <span>Two steps at the door. Ring the bell and we bring the ramp.</span>
          </p>
        </footer>
        <Dock />
      </div>
    </LookProvider>
  );
}
