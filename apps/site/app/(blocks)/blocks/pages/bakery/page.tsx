import { Bodoni_Moda, Lato, Pinyon_Script } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import s from "./bakery.module.css";
import { BoxProvider } from "./box-context";
import { Collect } from "./collect";
import { CroissantRow } from "./croissant-row";
import { Dock } from "./dock";
import { Nav } from "./nav";
import { Sellers } from "./sellers";

const display = Bodoni_Moda({ subsets: ["latin"], weight: ["400", "700"] });
const script = Pinyon_Script({ subsets: ["latin"], weight: "400" });
const body = Lato({ subsets: ["latin"], weight: ["400", "700"] });

export const metadata = blockMetadata("pages", "bakery");

const theme = {
  "--page-bg": "#fdf5e7",
  "--page-fg": "#3a1a15",
  "--page-muted": "#6d4a41",
  "--page-accent": "#a4231a",
  "--page-accent-fg": "#fff6e6",
  "--page-accent-deep": "#8a1b14",
  "--page-paper": "#fffdf8",
  "--page-crust": "#c9792f",
  "--page-tan": "#d9ae82",
  "--page-tan-light": "#ecd0b0",
  "--page-box": "#6b2130",
  "--page-box-light": "#8f3a49",
  "--page-box-dark": "#481420",
  "--page-shade": "rgba(52, 8, 8, 0.45)",
  "--font-display": display.style.fontFamily,
  "--font-script": script.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

/** Pastries engraved from Unsplash 1681218079567, 1586444248902 and 1633785587635. */
function Engraving({ name, className }: { name: string; className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`${s.engraving} ${className}`}
      style={
        {
          "--paper": `url(/pages/bakery/paper-${name}.webp)`,
          "--ink": `url(/pages/bakery/ink-${name}.webp)`,
        } as CSSProperties
      }
    />
  );
}

export default function BakeryPage() {
  return (
    <BoxProvider>
      <div className={s.root} style={theme}>
        <header className={s.header}>
          <a className={s.brand} href="#top">
            <span className={s.narrow}>Twenty Seven</span>
          </a>
          <Nav />
        </header>

        <main id="top">
          <section className={s.hero}>
            <h1>
              <b>Twenty</b> Seven
            </h1>
            <p>
              Butter layers in every croissant, folded by hand at 27 Mercer Street, Leeds. Out of
              the oven at seven. Go on, take a bite.
            </p>
            <CroissantRow />
          </section>

          <section className={s.proof} aria-labelledby="proof-title">
            <div className={s.proofArt}>
              {/* Photo: Unsplash 1609126979532 */}
              {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
              <img
                src="/pages/bakery/proof.webp"
                alt="Glazed cinnamon buns packed close together"
                width={1100}
                height={689}
                loading="lazy"
              />
              <Engraving name="loaf" className={s.loaf} />
              <Engraving name="croissant" className={s.crescent} />
              <Engraving name="knot" className={s.knot} />
            </div>
            <div className={s.proofText}>
              <h2>
                <span className={s.narrow}>
                  Slow dough
                  <br />
                  makes good <i>mornings</i>
                </span>
              </h2>
              <p>
                We mix on Monday what you eat on Wednesday. The dough rests cold for two nights,
                which is where the flavour comes from.
              </p>
              <p>
                Then it is butter, fold, turn and wait. Three times over, on one marble table, with
                the radio on.
              </p>
            </div>
          </section>

          <Sellers />

          <section className={s.magic} id="baking" aria-labelledby="magic-title">
            <h2 id="magic-title">
              <span className={s.narrow}>
                It is <i>mostly</i> the butter
              </span>
            </h2>
            <div className={s.pair}>
              <figure>
                {/* Photo: Unsplash 1659007747376, graded */}
                {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
                <img
                  src="/pages/bakery/macro-butter.webp"
                  alt="Swirls of soft yellow butter"
                  width={1100}
                  height={759}
                  loading="lazy"
                />
                <figcaption>Churned in Wensleydale, 84% fat, a little salt.</figcaption>
              </figure>
              <figure>
                {/* Photo: Unsplash 1623334044303 */}
                {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
                <img
                  src="/pages/bakery/macro-croissant.webp"
                  alt="Croissants on baking paper, dark and glossy from the oven"
                  width={1100}
                  height={759}
                  loading="lazy"
                />
                <figcaption>Baked dark, four minutes longer than most.</figcaption>
              </figure>
            </div>
          </section>

          <Collect />
        </main>

        <footer className={s.footer}>
          <p className={s.wordmark} aria-hidden="true">
            <b>Baked</b> by seven
          </p>
          <div className={s.footRow}>
            <p>
              27 Mercer Street
              <br />
              Leeds LS1 4QT
            </p>
            <p>
              Tuesday to Saturday, 7.00 to 15.00
              <br />
              Sunday, 8.00 until the shelves are empty
            </p>
            <p>
              <a href="tel:+441134960127">0113 496 0127</a>
              <br />
              <a href="mailto:hello@twentyseven.example">hello@twentyseven.example</a>
            </p>
          </div>
        </footer>
        <Dock />
      </div>
    </BoxProvider>
  );
}
