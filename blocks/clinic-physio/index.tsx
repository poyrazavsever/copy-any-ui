import { Figtree } from "next/font/google";
import type { CSSProperties } from "react";
import { Booking } from "./booking";
import s from "./clinic-physio.module.css";
import { Exercise } from "./exercise";
import { Fees, Team, Wear } from "./fees";
import { Hero } from "./hero";
import { STEPS } from "./physio";
import { PlaceProvider } from "./place-context";

const face = Figtree({ subsets: ["latin"], weight: ["400", "500", "600"] });

const theme = {
  "--sec-bg": "#e7e3ed",
  "--sec-fg": "#3b1642",
  "--sec-muted": "#67506e",
  "--sec-accent": "#ff7560",
  "--sec-accent-fg": "#32103a",
  "--sec-sheet": "#f6f4f9",
  "--sec-lilac": "#cfc5da",
  "--sec-line": "#c4b9d0",
  "--sec-soft-on-dark": "#d3c4dc",
  "--font-display": face.style.fontFamily,
  "--font-body": face.style.fontFamily,
} as CSSProperties;

export default function ClinicPhysioPage() {
  return (
    <PlaceProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Quarter Turn
          </a>
          <nav aria-label="Main">
            <a href="#visit">First visit</a>
            <a href="#fees">Fees</a>
            <a href="#team">Therapists</a>
            <a href="#contact">Contact</a>
          </nav>
          <a className={s.phone} href="tel:+441632960417">
            01632 960417
          </a>
          <a className={s.headBook} href="#book">
            Book
          </a>
        </header>

        <main>
          <Hero />

          <section className={s.visit} id="visit" aria-labelledby="visit-title">
            <div className={s.visitTop}>
              <h2 id="visit-title">Your first fifty minutes</h2>
              <Wear />
            </div>
            <ol>
              {STEPS.map(({ minutes, name, text }) => (
                <li key={name} style={{ "--minutes": minutes } as CSSProperties}>
                  <p className={s.minutes}>
                    {minutes}
                    <span> min</span>
                  </p>
                  <h3>{name}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </section>

          <Fees />
          <Team />
          <Booking />
          <Exercise />
        </main>

        <footer className={s.contact} id="contact">
          <h2>14 Candle Lane, Wexcombe</h2>
          <div>
            <p>
              Ground floor, no steps, wide door. Two parking spaces behind the house, and the number
              6 bus stops across the road.
            </p>
            <p>
              <a href="tel:+441632960417">01632 960417</a>
              <a href="mailto:hello@quarterturn.example">hello@quarterturn.example</a>
            </p>
            <dl>
              <div>
                <dt>Monday to Friday</dt>
                <dd>8:00 to 18:00</dd>
              </div>
              <div>
                <dt>Saturday</dt>
                <dd>9:00 to 12:00</dd>
              </div>
              <div>
                <dt>Sunday</dt>
                <dd>Closed</dd>
              </div>
            </dl>
          </div>
          <p className={s.small}>
            This page gives general information. It cannot tell you what is wrong, and it does not
            replace a visit to a physiotherapist or a doctor. In an emergency call 999.
          </p>
        </footer>
      </div>
    </PlaceProvider>
  );
}
