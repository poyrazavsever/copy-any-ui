import { Archivo } from "next/font/google";
import type { CSSProperties } from "react";
import { Bar } from "./bar";
import { BoothRoot } from "./booth";
import s from "./cinema.module.css";
import { Focus } from "./focus";
import { Hero } from "./hero";
import { Membership } from "./membership";
import { Nav } from "./nav";
import { SceneDefs, Street } from "./scenes";
import { Seats } from "./seats";
import { Week } from "./week";

// One variable family: stretched wide for the titles, normal width for reading.
const sans = Archivo({ subsets: ["latin"], axes: ["wdth"] });

const theme = {
  "--page-bg": "#200d1f",
  "--page-raise": "#2d1429",
  "--page-line": "#4d2b47",
  "--page-fg": "#fff2de",
  "--page-muted": "#c6abbd",
  "--page-accent": "#ff4f8f",
  "--page-accent-fg": "#26091c",
  "--page-ink": "#26091c",
  "--page-ink-soft": "#4e2743",
  "--page-paper": "#fff6e8",
  "--light": "#ffc25c",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function CinemaPage() {
  return (
    <BoothRoot className={s.root} style={theme}>
      <SceneDefs />
      <Nav />
      <main>
        <Hero />
        <Week />
        <Seats />
        <Bar />
        <Focus />
        <Membership />
        <section className={s.visit} id="visit" tabIndex={-1} aria-labelledby="visit-title">
          <h2 id="visit-title">
            3 Tallow Row,
            <br />
            the lit door
          </h2>
          <div className={s.visitText}>
            <p>
              Tram 4 to Merrin Quay, then two minutes uphill. There is a rail for forty bikes and
              nowhere sensible to park a car.
            </p>
            <p>
              Doors open an hour before the first film. No step from the street to row F, a loop in
              every seat, and the first film on Sunday always runs with subtitles.
            </p>
          </div>
          <Street className={s.street} />
        </section>
      </main>
      <footer className={s.footer}>
        <div>
          <p>
            <a href="mailto:lamp@lampblack.example">lamp@lampblack.example</a>
            <a href="tel:+441632960184">01632 960 184</a>
          </p>
          <p>
            <a href="#week">Programme</a>
            <a href="#seats">Seats</a>
            <a href="#membership">Membership</a>
          </p>
          <p>
            Lampblack is a cinema of forty-eight seats, run by the people who sit in them. Closed on
            Mondays.
          </p>
        </div>
        <p className={s.giant} aria-hidden="true">
          Lampblack
        </p>
      </footer>
    </BoothRoot>
  );
}
