import { DM_Sans, DM_Serif_Display, IBM_Plex_Mono } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import { BasketProvider, Nav } from "./basket";
import { Bunch } from "./bunch";
import s from "./florist.module.css";
import { Market } from "./market";
import { Picker } from "./picker";
import type { Stems } from "./stems";
import { Weddings } from "./weddings";
import { Weekly } from "./weekly";

const display = DM_Serif_Display({ subsets: ["latin"], weight: "400" });
const body = DM_Sans({ subsets: ["latin"], weight: ["400", "500", "600"] });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"] });

export const metadata = blockMetadata("pages", "florist");

const theme = {
  "--page-bg": "#f7efe2",
  "--page-fg": "#1f3a2c",
  "--page-muted": "#4f6154",
  "--page-accent": "#c93220",
  "--page-accent-fg": "#fff6e8",
  "--page-red": "#d0341e",
  "--page-red-deep": "#8f1c10",
  "--page-sand": "#f0ddbd",
  "--page-butter": "#f3cf73",
  "--page-green": "#1f3a2c",
  "--page-green-light": "#2d4f3d",
  "--page-green-fg": "#fbf0dc",
  "--page-card": "#fffcf6",
  "--page-kraft": "#cba272",
  "--page-stalk": "#5f8a3a",
  "--page-stalk-dark": "#35551f",
  "--page-glass": "#eef6f0",
  "--page-shade": "#4a1206",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
  "--font-mono": mono.style.fontFamily,
} as CSSProperties;

const heroStems: Stems = {
  flowers: [
    "poppy",
    "anemone",
    "ranunculus",
    "butter-ranunculus",
    "butter-ranunculus",
    "anemone",
    "ranunculus",
    "poppy",
    "orange-tulip",
    "poppy",
    "anemone",
    "yellow-tulip",
    "ranunculus",
    "anemone",
    "orange-tulip",
    "orange-tulip",
  ],
  leaves: 6,
};

export default function FloristPage() {
  return (
    <BasketProvider>
      <div className={s.root} style={theme}>
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Bramble & Twine
          </a>
          <Nav />
        </header>

        <main id="top">
          <section className={s.hero}>
            <div className={s.heroText}>
              <h1>
                <span>Cut at six.</span> <span>On your table</span> <span>by noon.</span>
              </h1>
              <p>
                A small flower shop at 8 Paul’s Lane, Cork. We go to the market before you wake up
                and tie what we find.
              </p>
              <a className={s.button} href="#pick">
                Pick your stems
              </a>
            </div>
            <div className={s.heroArt}>
              <Bunch
                stems={heroStems}
                sway
                label="Poppies, anemones, ranunculus and tulips in a glass jar"
              />
            </div>
          </section>

          <section className={s.market} id="market" aria-labelledby="market-title">
            <h2 id="market-title">This week’s market bunches</h2>
            <Market />
          </section>

          <section className={s.pick} id="pick" aria-labelledby="pick-title">
            <svg
              className={s.wave}
              viewBox="0 0 1440 40"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path d="M0 24C160 40 300 34 470 18S800 0 960 16S1290 44 1440 14V40H0Z" />
            </svg>
            <div className={s.pickHead}>
              <h2 id="pick-title">
                Choose them one by one.
                <br />
                We do the knot.
              </h2>
              <p>
                €2 to €5 a stem, five at least.
                <br />
                Wrapped in kraft, tied with twine.
              </p>
            </div>
            <Picker />
          </section>

          <section className={s.weeklyBand} id="weekly" aria-labelledby="weekly-title">
            <Weekly />
          </section>

          <section className={s.weddingBand} id="weddings" aria-labelledby="weddings-title">
            <Weddings />
          </section>
        </main>

        <footer className={s.footer}>
          <p className={s.footLine}>Come and smell the shop.</p>
          <div>
            <p>
              8 Paul’s Lane, Cork
              <br />
              T12 XY80
            </p>
            <p>
              Monday to Saturday, 8.00 to 18.00
              <br />
              Closed Sundays, so are the tulips
            </p>
            <p>
              <a href="tel:+353215550142">021 555 0142</a>
              <br />
              <a href="mailto:hello@brambleandtwine.example">hello@brambleandtwine.example</a>
            </p>
          </div>
        </footer>
      </div>
    </BasketProvider>
  );
}
