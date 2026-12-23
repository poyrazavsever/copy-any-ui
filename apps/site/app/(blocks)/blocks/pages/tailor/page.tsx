import type { Metadata } from "next";
import { Hanken_Grotesk, Ibarra_Real_Nova } from "next/font/google";
import type { CSSProperties } from "react";
import { AtelierProvider, Board, Fitting, Mills } from "./atelier";
import { ChalkLine } from "./chalk";
import { Doors } from "./doors";
import { Header } from "./nav";
import s from "./tailor.module.css";

/*
 * Photos, Unsplash: hero photo-1633655442168-c6ef0ed2f984, cloth photo-1705493254146-710211d851fa,
 * photo-1705493254703-0eb2b654d538, photo-1705493253575-e911888621ff, photo-1705493254173-7c2d7a7a83fe,
 * doors photo-1580568287125-ae9bad4f0eef, photo-1667283831538-34bba5aeb094,
 * photo-1722858958066-97deb3471c89, photo-1791658439713-95b3f0033e70,
 * shears photo-1503792501406-2c40da09e1e2. The weaves on the jacket are drawn thread by thread.
 */

const display = Ibarra_Real_Nova({ subsets: ["latin"], weight: ["500", "600"] });
const body = Hanken_Grotesk({ subsets: ["latin"] });

export const metadata: Metadata = { title: "Ormeley · Landing pages" };

const theme = {
  "--page-bg": "#f5f0e2",
  "--page-fg": "#2a1b13",
  "--page-muted": "#6b594b",
  "--page-accent": "#a9803c",
  "--page-accent-fg": "#20130c",
  "--page-dark": "#22140d",
  "--page-dark-fg": "#f4ecdc",
  "--page-dark-muted": "#c9b9a4",
  "--page-brass": "#cda562",
  "--page-line": "rgb(42 27 19 / 0.2)",
  "--shade": "#160c07",
  "--shine": "#fffaf0",
  "--satin-low": "#120e0c",
  "--satin-mid": "#2b2420",
  "--satin-high": "#5a4e46",
  "--lining-sand": "#a98d6b",
  "--lining-wine": "#6d1f2a",
  "--lining-bottle": "#1f4a3d",
  "--horn-high": "#8a7464",
  "--horn-mid": "#3f3029",
  "--horn-low": "#1c1310",
  "--brass-high": "#fbe6ab",
  "--brass-mid": "#c0933f",
  "--brass-low": "#6d4a17",
  "--tortoise-high": "#e39a4e",
  "--tortoise-mid": "#7a3614",
  "--tortoise-low": "#2b0f07",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function TailorPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <Header />
      <AtelierProvider>
        <main>
          <section className={s.hero}>
            <picture>
              <source media="(max-width: 760px)" srcSet="/pages/tailor/hero-phone.webp" />
              {/* biome-ignore lint/performance/noImgElement: pre-sized art-directed webp */}
              <img
                src="/pages/tailor/hero.webp"
                alt="A camel jacket on a tailor's dummy, a second lapel being tried on the shoulder"
                width={2000}
                height={1000}
                fetchPriority="high"
              />
            </picture>
            <div className={s.heroText}>
              <h1>
                Cut to the way
                <br />
                you stand
              </h1>
              <p>
                Jackets, suits and overcoats, drawn, cut and sewn in one room on Cutler Street,
                Edinburgh.
              </p>
              <div>
                <a className={s.outline} href="#fittings">
                  Book a fitting
                </a>
                <a className={s.textLink} href="#board">
                  Draw your jacket
                </a>
              </div>
            </div>
          </section>

          <div className={s.paper}>
            <ChalkLine />
            <section id="board" className={s.section} data-chalk aria-labelledby="board-title">
              <h2 id="board-title">The drawing board</h2>
              <Board />
            </section>
            <section id="cloth" className={s.section} data-chalk aria-labelledby="cloth-title">
              <h2 id="cloth-title">Three mills we trust</h2>
              <Mills />
            </section>
            <section
              id="wardrobe"
              className={s.section}
              data-chalk
              aria-labelledby="wardrobe-title"
            >
              <h2 id="wardrobe-title">Open the wardrobe</h2>
              <Doors />
            </section>
          </div>

          <section id="fittings" className={s.fittings} aria-labelledby="fittings-title">
            {/* biome-ignore lint/performance/noImgElement: pre-sized cut-out */}
            <img
              className={s.shears}
              src="/pages/tailor/shears.webp"
              alt=""
              width={1300}
              height={702}
              loading="lazy"
            />
            <div>
              <h2 id="fittings-title">Come and be measured</h2>
              <p>
                It takes forty minutes and thirty-one measurements. There is coffee, and nothing to
                pay until the cloth is cut.
              </p>
            </div>
            <Fitting />
          </section>
        </main>
      </AtelierProvider>

      <footer className={s.footer}>
        <a className={s.logo} href="#top" aria-label="Ormeley Tailors, back to top">
          <small>TAILORS</small>
          ORMELEY
        </a>
        <address>
          14 Cutler Street
          <br />
          Edinburgh EH1 2QP
        </address>
        <p>
          Tuesday to Saturday
          <br />
          10:00 to 18:00
        </p>
        <p>
          <a href="tel:+441315550148">0131 555 0148</a>
          <br />
          <a href="mailto:room@ormeley.example">room@ormeley.example</a>
        </p>
      </footer>
    </div>
  );
}
