import { Anybody, Italiana, Raleway } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import { Breath } from "./breath";
import { Day } from "./day";
import { Nav } from "./nav";
import { Chevrons, Practice } from "./practice";
import { Prices } from "./prices";
import s from "./spa.module.css";

// Photos: Unsplash (Unsplash licence), graded together:
// wall + bowl (one photo, widened and split into two layers), blocks 1646239646963-b0b9be56d6b5,
// sound 1619968747226-67769140323a, studio 1797675767988-93289d815339 (mats recoloured to clay),
// linen 1757382603782-839864de55d7.
// bowl 1639390167093-9c62311fe84d, incense 1617954095840-0427f79be4cf

const serif = Italiana({ subsets: ["latin"], weight: "400" });
const wide = Anybody({ subsets: ["latin"], axes: ["wdth"] });
const body = Raleway({ subsets: ["latin"], weight: ["400", "500"] });

export const metadata = blockMetadata("pages", "spa");

const theme = {
  "--page-morning": "#eeebe6",
  "--page-evening": "#ecd8c6",
  "--page-bg": "#eeebe6",
  "--page-fg": "#3b1a12",
  "--page-muted": "#6b5046",
  "--page-accent": "#a94f2d",
  "--page-accent-fg": "#fffaf4",
  "--clay-dark": "#3b1712",
  "--clay": "#a9532f",
  "--clay-khaki": "#786749",
  "--sun": "#bd6440",
  "--sun-deep": "#a84c2c",
  "--paper": "#fffdf9",
  "--light": "#fff1d6",
  "--light-evening": "#ff9a52",
  "--smoke": "#fff8ee",
  "--dusk": "#6e2a12",
  "--line": "rgba(59, 26, 18, 0.28)",
  "--font-display": serif.style.fontFamily,
  "--font-wide": wide.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

function WindowLight({ className }: { className: string }) {
  return (
    <div className={className} aria-hidden>
      <div className={s.panes}>
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <i key={n} />
        ))}
      </div>
    </div>
  );
}

export default function SpaPage() {
  return (
    <div style={theme}>
      <Day className={s.root}>
        <Nav />
        <main>
          <section className={s.hero} data-pass="top">
            <div className={s.scene}>
              {/* biome-ignore lint/performance/noImgElement: background layer of the hero */}
              <img
                className={s.wall}
                src="/pages/spa/wall.webp"
                alt=""
                width={1600}
                height={973}
                fetchPriority="high"
              />
              <WindowLight className={s.heroLight} />
              <Breath />
            </div>
            <h1>
              Come in with the tide, <br />
              go home slower.
            </h1>
            <p className={s.lead}>
              Yoga, sound and sitting still, in one warm room behind Margate harbour.
              <a href="#week">
                See the week <Chevrons />
              </a>
            </p>
          </section>

          <Practice>
            <section className={s.room} id="room" data-pass aria-labelledby="spa-room">
              <div className={s.roomPhoto}>
                {/* biome-ignore lint/performance/noImgElement: full-bleed local webp */}
                <img
                  src="/pages/spa/studio.webp"
                  alt="Clay-coloured mats and cushions around a tray of candles on an oak floor"
                  width={2000}
                  height={1111}
                  loading="lazy"
                />
                <WindowLight className={s.roomLight} />
              </div>
              <div className={s.roomCard}>
                <h2 id="spa-room">
                  one room, twelve mats and the whole <em>afternoon.</em>
                </h2>
                <p>
                  Ebb was a sail loft until 2019. We kept the oak floor and the blinds, took out the
                  mirrors and put the kettle by the door. Classes stay at twelve people so nobody
                  has to whisper.
                </p>
                <a href="#week">
                  Find your hour <Chevrons />
                </a>
              </div>
            </section>
          </Practice>

          <section className={s.prices} id="prices" aria-labelledby="spa-prices">
            <h2 id="spa-prices">
              <span>Come back</span>
              <em>with the tide.</em>
            </h2>
            <Prices />
          </section>

          <section className={s.linen} aria-labelledby="spa-linen">
            {/* biome-ignore lint/performance/noImgElement: full-bleed local webp */}
            <img
              src="/pages/spa/linen.webp"
              alt="Sand-coloured linen gathered into a soft swirl"
              width={1920}
              height={835}
              loading="lazy"
            />
            <div>
              <h2 id="spa-linen">
                bring nothing, <br />
                we have the <em>rest.</em>
              </h2>
              <p>
                <a className={s.pale} href="tel:+441843555019">
                  Call 01843 555 019
                </a>
                <a className={s.blush} href="mailto:hello@ebb.example">
                  Write to us
                </a>
              </p>
            </div>
          </section>
        </main>

        <footer className={s.footer}>
          <nav aria-label="Footer">
            <a href="#practice">Practice</a>
            <a href="#week">Schedule</a>
            <a className={s.footLogo} href="#top">
              ebb studio
            </a>
            <a href="#room">The room</a>
            <a href="#prices">Prices</a>
          </nav>
          <p>3 Pump Lane, Margate. Open every day, first class at seven.</p>
        </footer>
      </Day>
    </div>
  );
}
