import { ArrowRight } from "lucide-react";
import { Archivo } from "next/font/google";
import { Board } from "./board";
import s from "./ink-script.module.css";

const sans = Archivo({ subsets: ["latin"], variable: "--font-ink" });

export default function InkScriptHero() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <Board>
        <p className={s.who}>
          Juno
          <br />
          Sign painters in Ghent
        </p>
        <nav className={s.nav} aria-label="Main">
          <a href="#work">Work</a>
          <a href="#prices">Prices</a>
          <a href="#visit">Visit</a>
        </nav>
        <h1 className={s.title}>
          <span>We paint signs </span>
          <span>you can read </span>
          <span>
            from the{" "}
            <em>
              tram
              <svg viewBox="0 0 300 80" preserveAspectRatio="none" aria-hidden="true">
                <path
                  pathLength="1"
                  d="M12 40C90 18 190 10 286 14C210 22 140 34 84 52C150 38 220 32 280 34C230 40 190 50 158 64"
                />
              </svg>
            </em>
          </span>
        </h1>
        <div className={s.offer}>
          <p>Shopfronts, menus and the odd van, all with a brush and enamel.</p>
          <a href="#quote">
            Ask for a price
            <ArrowRight aria-hidden="true" />
          </a>
        </div>
      </Board>
    </main>
  );
}
