import { Darker_Grotesque, Libre_Franklin } from "next/font/google";
import type { CSSProperties } from "react";
import { Separations } from "./art";
import { Checkout } from "./checkout";
import { Copies } from "./copies";
import { EMAIL, PHONE, PHONE_HREF } from "./data";
import { FileCheck } from "./file-check";
import { Hero } from "./hero";
import { HeaderPrice, OrderProvider } from "./order";
import { Papers } from "./papers";
import { LayoutHelp, Prices } from "./prices";
import s from "./print-shop.module.css";

const display = Darker_Grotesque({ subsets: ["latin"], weight: ["700", "800"] });
const body = Libre_Franklin({ subsets: ["latin"], weight: ["400", "600"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#1e2036",
  "--sec-muted": "#555a70",
  "--sec-accent": "#1e2036",
  "--sec-accent-fg": "#ffffff",
  "--sec-line": "#cfd2dc",
  "--ink-c": "#35b6ea",
  "--ink-m": "#ee4f9d",
  "--ink-y": "#ffe41f",
  "--ink-k": "#1e2036",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const BIG = [
  { name: "A2 poster", size: "42 × 59 cm", price: 9 },
  { name: "A1 poster", size: "59 × 84 cm", price: 16 },
  { name: "A0 poster", size: "84 × 119 cm", price: 28 },
  { name: "Roller banner", size: "85 × 200 cm, with stand and bag", price: 75 },
  { name: "Outdoor banner", size: "300 × 100 cm, with eyelets", price: 96 },
];

export default function PrintShopPage() {
  return (
    <OrderProvider>
      <div className={s.root} style={theme} id="top">
        <Separations />
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Tindle Print
          </a>
          <nav aria-label="Main">
            <a href="#file">File check</a>
            <a href="#prices">Prices</a>
            <a href="#paper">Paper</a>
            <a href="#big">Big formats</a>
            <a href="#copies">Copies</a>
          </nav>
          <a className={s.ring} href={PHONE_HREF}>
            {PHONE}
          </a>
          <HeaderPrice />
        </header>

        <main>
          <Hero />
          <FileCheck />
          <Prices />
          <Papers />
          <LayoutHelp />

          <section className={s.big} id="big" aria-labelledby="big-title">
            <h2 id="big-title">Up to three metres wide</h2>
            {/* biome-ignore lint/a11y/noNoninteractiveTabindex: a row that scrolls sideways on phones */}
            <section className={s.wall} tabIndex={0} aria-label="Large sizes next to a person">
              {/* One unit is one centimetre. */}
              <svg
                viewBox="0 0 700 212"
                role="img"
                aria-label="A person 170 cm tall beside A2, A1 and A0 posters, a roller banner and a three metre outdoor banner, all to scale"
              >
                <g className={s.k}>
                  <circle cx="34" cy="51" r="11" />
                  <path d="M17 82a17 17 0 0 1 34 0v48h-6v80H35.500v-70h-3v70H23v-80h-6Z" />
                  <path d="M0 210H700v2H0Z" />
                </g>
                <g className={s.c}>
                  <path d="M90 31.100h84.100v118.900H90Z" />
                  <path d="M215 110h85v100h-85Z" />
                  <path d="M400 50h300v100H400Z" />
                </g>
                <g className={s.m}>
                  <path d="M90 65.900h59.400V150H90Z" />
                  <path d="M215 10h85v200h-85Z" />
                  <circle cx="625" cy="100" r="50" />
                </g>
                <g className={s.y}>
                  <path d="M90 90.600h42V150H90Z" />
                  <circle cx="257.500" cy="72" r="30" />
                  <path d="M400 50h100v100H400Z" />
                </g>
                <g className={s.sizes}>
                  <text x="153" y="46">
                    A0
                  </text>
                  <text x="129" y="81" data-light="">
                    A1
                  </text>
                  <text x="111" y="106" data-light="">
                    A2
                  </text>
                </g>
              </svg>
            </section>
            <ul>
              {BIG.map((b) => (
                <li key={b.name}>
                  <b>{b.name}</b>
                  <span>{b.size}</span>
                  <strong>£{b.price}</strong>
                </li>
              ))}
            </ul>
            <p>
              Ready the next working day when your file is here by noon. Ring{" "}
              <a href={PHONE_HREF}>{PHONE}</a> for odd sizes.
            </p>
          </section>

          <Copies />
          <Checkout />
        </main>

        <footer className={s.footer}>
          <p className={s.brand}>Tindle Print</p>
          <address>
            27 Inkle Street, Askerby
            <br />
            Round the back for loading
          </address>
          <p>
            Monday to Friday, 8.30 to 17.30
            <br />
            Saturday, 10.00 to 14.00, counter only
          </p>
          <p>
            <a href={PHONE_HREF}>{PHONE}</a>
            <br />
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          </p>
        </footer>
      </div>
    </OrderProvider>
  );
}
