import { Encode_Sans, Encode_Sans_Expanded } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./backpack-shop.module.css";
import { BagDefs } from "./bag";
import { Buy } from "./buy";
import { DELIVERY, FREE_FROM, pounds, TOTAL_GRAMS, WEIGHTS } from "./data";
import { Fits } from "./fits";
import { Hero } from "./hero";
import { Parts } from "./parts";
import { Header, ShopProvider } from "./shop";
import { Size } from "./size";
import { Weave } from "./weave";
import { Years } from "./years";

const display = Encode_Sans_Expanded({ subsets: ["latin"], weight: ["600", "700"] });
const body = Encode_Sans({ subsets: ["latin"], weight: ["400", "500", "600"] });

const theme = {
  "--page-bg": "#dce5ec",
  "--page-floor": "#c9d6e0",
  "--page-sheet": "#eff4f7",
  "--page-fg": "#1b2c3b",
  "--page-muted": "#465a6b",
  "--page-line": "#b4c4d0",
  "--page-accent": "#1b2c3b",
  "--page-accent-fg": "#f4f8fa",
  "--page-hollow": "#223442",
  "--page-body": "#a3b7c6",
  "--page-body-deep": "#7f97a9",
  "--cloth-ochre": "#d99f2b",
  "--cloth-moss": "#6b7843",
  "--cloth-brick": "#b04b35",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const CARE = [
  { what: "Brush it", how: "Let mud dry first. Then a stiff brush, outdoors." },
  { what: "Rinse it cold", how: "A hose or a bath. Never the washing machine: it strips the wax." },
  { what: "Hang it open", how: "Unroll the top and leave it in the shade until it is dry." },
  { what: "Wax it once a year", how: "Rub the bar in, then warm it with a hairdryer." },
];

export default function BackpackShopPage() {
  return (
    <ShopProvider style={theme}>
      <BagDefs />
      <Header />
      <main>
        <Hero />
        <Fits />
        <Size />
        <Parts />

        <section className={s.cloth} aria-labelledby="cloth-title">
          <div className={s.clothText}>
            <h2 id="cloth-title">Cotton canvas, waxed until rain runs off</h2>
            <p>
              475 grams to the square metre, dyed before it is woven. It is heavier than nylon. It
              is also quiet, easy to sew and better looking with age.
            </p>
          </div>
          <Weave />
          <div className={s.weight}>
            <h3>{TOTAL_GRAMS.toLocaleString("en-GB")} g in size M</h3>
            <ul>
              {WEIGHTS.map((w) => (
                <li key={w.name} style={{ "--g": w.grams } as CSSProperties}>
                  <span>{w.name}</span>
                  <b>{w.grams} g</b>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={s.care} aria-labelledby="care-title">
          <h2 id="care-title">Looking after it</h2>
          <dl>
            {CARE.map((c) => (
              <div key={c.what}>
                <dt>{c.what}</dt>
                <dd>{c.how}</dd>
              </div>
            ))}
          </dl>
        </section>

        <Years />
        <Buy />
      </main>
      <footer className={s.footer}>
        <a className={s.brand} href="#top">
          Bramlow
        </a>
        <p>Cut and sewn at Mill Yard, Ossgarth</p>
        <p>
          <a href="mailto:mend@bramlow.example">mend@bramlow.example</a>
          <a href="tel:+441632960389">01632 960389</a>
        </p>
        <p>
          Delivery {pounds(DELIVERY)}, free from {pounds(FREE_FROM)}
        </p>
      </footer>
    </ShopProvider>
  );
}
