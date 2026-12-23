import { ArrowUpRight } from "lucide-react";
import { Cormorant_Garamond, Instrument_Sans, Instrument_Serif } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import { Dusk } from "./dusk";
import { Listings } from "./listings";
import { Night } from "./night";
import s from "./realestate.module.css";
import { Viewing } from "./viewing";

const word = Cormorant_Garamond({ subsets: ["latin"], weight: "300" });
const display = Instrument_Serif({ subsets: ["latin"], weight: "400" });
const body = Instrument_Sans({ subsets: ["latin"], weight: ["400", "500"] });

export const metadata = blockMetadata("pages", "realestate");

const theme = {
  "--page-bg": "#f3bd8f",
  "--page-fg": "#1d1a18",
  "--page-muted": "#655d57",
  "--page-accent": "#f3bd8f",
  "--page-accent-fg": "#1d1a18",
  "--page-sheet": "#fffdfa",
  "--page-line": "#d9d2ca",
  "--page-night": "#0d0f14",
  "--page-night-fg": "#fdf6ee",
  "--page-night-muted": "#b9b1a8",
  "--page-sky-top": "#05070f",
  "--page-sky-low": "#232a3f",
  "--font-word": word.style.fontFamily,
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function RealEstatePage() {
  return (
    <div className={s.root} style={theme}>
      <div className={s.sheet}>
        <Dusk />

        <main>
          <section className={s.about} id="about" aria-labelledby="about-title">
            <h2 id="about-title">
              Any house looks good
              <br />
              at noon
            </h2>
            <div className={s.aboutGrid}>
              <div className={s.aboutLead}>
                <h3>Eleven houses, all visited at sunset</h3>
                <p>
                  Vesper sells houses within two hours of Lisbon. We take you there when the sun
                  goes down, because that is when you will be home.
                </p>
                <a className={s.pill} href="#houses">
                  See the houses
                </a>
              </div>
              {/* Photo: Unsplash 1733836851111-656a85e676ce, graded */}
              {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
              <img
                src="/pages/realestate/eaves.webp"
                alt="The upper floor of a white house under deep eaves, two tall windows glowing at dusk"
                width={840}
                height={960}
                loading="lazy"
              />
              <dl>
                <div>
                  <dt>One agent, start to keys</dt>
                  <dd>The person who opens the door also signs the papers with you.</dd>
                </div>
                <div>
                  <dt>Two percent, paid by the seller</dt>
                  <dd>Buyers pay us nothing, and we say so before the first visit.</dd>
                </div>
                <div>
                  <dt>The survey comes first</dt>
                  <dd>You read about the roof and the damp before you see the view.</dd>
                </div>
              </dl>
            </div>
          </section>

          <Night />
          <Listings />
          <Viewing />
        </main>

        <footer className={s.footer}>
          <div className={s.footRow}>
            <p>
              Rua do Alecrim 40, Lisbon
              <br />
              Open 14.00 to 21.00, closed Monday
            </p>
            <p>
              <a href="tel:+351210000140">+351 21 000 0140</a>
              <br />
              <a href="mailto:evening@vesper.example">evening@vesper.example</a>
            </p>
            <a className={s.toTop} href="#top">
              Back to sunset
              <ArrowUpRight aria-hidden />
            </a>
          </div>
          <p className={s.footWord} aria-hidden>
            VESPER
          </p>
        </footer>
      </div>
    </div>
  );
}
