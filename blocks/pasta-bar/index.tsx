import { Asap, Asap_Condensed } from "next/font/google";
import type { CSSProperties } from "react";
import { Board } from "./board";
import { BowlBuilder } from "./bowl";
import { Hero } from "./hero";
import { Wordmark } from "./holes";
import { KitchenProvider } from "./kitchen";
import { Matches } from "./matches";
import { clock, week } from "./menu";
import { Nav } from "./nav";
import s from "./pasta-bar.module.css";
import { Stools } from "./stools";
import { Timer } from "./timer";

const display = Asap_Condensed({ subsets: ["latin"], weight: "900" });
const body = Asap({ subsets: ["latin"] });

const theme = {
  "--page-bg": "#c9e2f0",
  "--page-fg": "#3b1230",
  "--page-muted": "#65405a",
  "--page-accent": "#cf2b1a",
  "--page-accent-fg": "#f3fafe",
  "--page-pale": "#e6f3fa",
  "--page-pasta": "#f6bd3a",
  "--page-raw": "#fff4d2",
  "--page-bronze": "#c98a3e",
  "--page-enamel": "#d8321f",
  "--page-steel": "#cfdbe4",
  "--page-shadow": "#4a0d1c",
  "--page-china": "#ffffff",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const axis = [12, 15, 18, 21];
const along = (h: number) => `${((h - 12) / 11) * 100}%`;

export default function PastaBarPage() {
  return (
    <KitchenProvider>
      <div className={s.root} style={theme}>
        <Nav />
        <main>
          <Hero />

          <section className={s.shapes} id="shapes" aria-labelledby="shapes-title">
            <h2 id="shapes-title">Which sauce sticks to what</h2>
            <Matches />
          </section>

          <BowlBuilder />
          <Board />
          <Timer />
          <Stools />

          <section className={s.hours} id="hours" aria-labelledby="hours-title">
            <div>
              <h2 id="hours-title">Open this long</h2>
              <address>
                6 Mill Race, by the old lock
                <br />
                <a href="tel:+441632960174">01632 960174</a>
                <br />
                <a href="mailto:ciao@foro.example">ciao@foro.example</a>
              </address>
            </div>
            <div className={s.strands}>
              <div className={s.axis} aria-hidden="true">
                {axis.map((h) => (
                  <span key={h} style={{ left: along(h) }}>
                    {h}
                  </span>
                ))}
              </div>
              <dl>
                {week.map(({ day, open }) => (
                  <div key={day}>
                    <dt>
                      {day.slice(0, 3)}
                      <i>{day.slice(3)}</i>
                    </dt>
                    <dd>
                      {open.length ? (
                        open.map(([from, to]) => (
                          <span
                            key={from}
                            className={s.strand}
                            style={{ left: along(from), width: `${((to - from) / 11) * 100}%` }}
                          >
                            {clock(from)} to {clock(to)}
                          </span>
                        ))
                      ) : (
                        <span className={s.closed}>Closed, we clean the dies</span>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        </main>

        <footer className={s.footer}>
          <Wordmark className={s.giant} />
          <p>Foro is Italian for hole.</p>
          <a href="#top">Back to the press</a>
        </footer>
      </div>
    </KitchenProvider>
  );
}
