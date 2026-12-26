import { Instrument_Sans, Rosarivo } from "next/font/google";
import type { CSSProperties } from "react";
import { BasketProvider, Header } from "./basket";
import { Doctor } from "./doctor";
import { Finder } from "./finder";
import { Hero } from "./hero";
import s from "./plant-shop.module.css";
import { FREE_FROM, POST, pounds } from "./plants";
import { Potting } from "./potting";

const display = Rosarivo({ subsets: ["latin"], weight: "400", style: ["normal", "italic"] });
const body = Instrument_Sans({ subsets: ["latin"], weight: ["400", "500", "600"] });

const NURSERY = "#174a35";

const theme = {
  "--page-bg": "#dce7f3",
  "--page-fg": "#10352a",
  "--page-muted": "#3e5a5a",
  "--page-accent": "#d80f5f",
  "--page-accent-fg": "#ffffff",
  "--page-sheet": "#edf3fa",
  "--page-light": "#fffdf2",
  "--page-line": "#b3c6d8",
  "--page-deep": "#0f3227",
  "--page-soft-on-dark": "#a9c8bb",
  "--page-shade": "#0d2b3a",
  "--page-strap": "#ff2f7e",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function PlantShopPage() {
  return (
    <BasketProvider>
      <div className={s.root} style={theme} id="top">
        <Header />
        <main>
          <Hero glaze={NURSERY} />
          <Finder glaze={NURSERY} />
          <Potting />
          <Doctor glaze="#2444c9" />

          <section className={s.visit} id="visit" aria-labelledby="visit-title">
            <h2 id="visit-title">Come and get your sleeves wet</h2>
            <div className={s.bringing}>
              <p>
                Bring a plant that has outgrown its pot. On Saturday mornings the potting bench is
                yours, the soil is free, and somebody who knows will stand next to you.
              </p>
              <address>
                Flatleaf
                <br />
                The Old Vinery, Orchard Walk
              </address>
            </div>
            <dl className={s.hours}>
              <div>
                <dt>Wednesday to Friday</dt>
                <dd>10:00 to 17:00</dd>
              </div>
              <div>
                <dt>Saturday, bench from 9:00 to 12:00</dt>
                <dd>9:00 to 17:00</dd>
              </div>
              <div>
                <dt>Sunday</dt>
                <dd>11:00 to 15:00</dd>
              </div>
              <div>
                <dt>Monday and Tuesday</dt>
                <dd>Packing day</dd>
              </div>
            </dl>
          </section>
        </main>

        <footer className={s.footer}>
          {/* biome-ignore lint/performance/noImgElement: plain local webp */}
          <img
            src="/blocks/plant-shop/strip.webp"
            alt="All eight plants pressed in a row"
            width={2880}
            height={365}
            loading="lazy"
          />
          <div>
            <p className={s.footBrand}>Flatleaf</p>
            <p>
              <a href="mailto:hello@flatleaf.example">hello@flatleaf.example</a>
              <a href="tel:+441632960284">01632 960284</a>
            </p>
            <p>
              Sent on Mondays and Tuesdays. {pounds(POST)}, free from {pounds(FREE_FROM)}.
            </p>
            <a href="#top">Back up to the light</a>
          </div>
        </footer>
      </div>
    </BasketProvider>
  );
}
