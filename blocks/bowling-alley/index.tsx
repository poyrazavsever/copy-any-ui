import { Jost, Sansita } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./bowling-alley.module.css";
import { HOUSE } from "./data";
import { HeroLane } from "./hero-lane";
import { Kitchen } from "./kitchen";
import { Leagues } from "./leagues";
import { Party } from "./party";
import { PinShapes } from "./pin";
import { ScoreCard } from "./score-card";
import { Tonight } from "./tonight";
import { WayThere } from "./way-there";

const display = Sansita({ subsets: ["latin"], weight: ["700", "800"] });
const body = Jost({ subsets: ["latin"], weight: ["400", "500", "600"] });

const theme = {
  "--page-bg": "#ffffff",
  "--page-fg": "#17264f",
  "--page-muted": "#4b5876",
  "--page-accent": "#c91c39",
  "--page-accent-deep": "#a5132d",
  "--page-accent-fg": "#ffffff",
  "--page-mint": "#b9e6d5",
  "--page-mint-pale": "#e6f6f0",
  "--page-mint-mid": "#8ccdb6",
  "--page-mint-deep": "#1f6f5d",
  "--page-mint-dark": "#175446",
  "--page-line": "#c6ddd5",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const LINKS = [
  { href: "#tonight", label: "Tonight" },
  { href: "#scoring", label: "Scoring" },
  { href: "#birthdays", label: "Birthdays" },
  { href: "#leagues", label: "Leagues" },
  { href: "#kitchen", label: "Kitchen" },
  { href: "#way", label: "Way here" },
];

export default function BowlingAlleyPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <PinShapes />
      <div className={s.first}>
        <header className={s.header}>
          <a className={s.brand} href="#top">
            {HOUSE.name}
          </a>
          <nav className={s.nav} aria-label="Main">
            {LINKS.map((link) => (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ))}
          </nav>
          <a className={s.headerCall} href="#tonight">
            Book a lane
          </a>
        </header>
        <section className={s.hero} aria-labelledby="hero-title">
          <h1 id="hero-title">Lane seven is yours.</h1>
          <HeroLane>
            <div className={s.intro}>
              <p>
                Twelve lanes, a kitchen and shoes that fit, at the far end of Lido Road. Seven is
                free tonight at 19:00, for up to six of you.
              </p>
              <a className={s.button} href="#tonight">
                Book a lane tonight
              </a>
            </div>
          </HeroLane>
        </section>
      </div>
      <main>
        <Tonight />
        <ScoreCard />
        <Party />
        <Leagues />
        <Kitchen />
        <WayThere />
      </main>
      <footer className={s.footer}>
        <span className={s.brand}>{HOUSE.name}</span>
        <nav aria-label="Footer">
          {LINKS.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>
        <a href="#top">Back to the lane</a>
      </footer>
    </div>
  );
}
