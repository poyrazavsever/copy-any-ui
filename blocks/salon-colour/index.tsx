import { Gloock, Mulish } from "next/font/google";
import type { CSSProperties } from "react";
import { Book } from "./book";
import { Drawings } from "./drawings";
import { Hero } from "./hero";
import { Prices } from "./prices";
import s from "./salon-colour.module.css";
import { ColourProvider } from "./state";
import { Team } from "./team";
import { Upkeep } from "./upkeep";

const display = Gloock({ subsets: ["latin"], weight: "400" });
const body = Mulish({ subsets: ["latin"], weight: ["400", "600", "700"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#4a0f26",
  "--sec-muted": "#74404f",
  "--sec-accent": "#5c1330",
  "--sec-accent-fg": "#ffffff",
  "--sec-rose": "#dfaeae",
  "--sec-rose-deep": "#cf9496",
  "--sec-rose-muted": "#642238",
  "--sec-line": "#e6cdd0",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function SalonColourPage() {
  return (
    <ColourProvider>
      <div className={s.root} style={theme} id="top">
        <Drawings />
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Second Shade
          </a>
          <p>Hair colour in Otterleigh. Open Tuesday to Saturday.</p>
          <nav aria-label="Main">
            <a href="#prices">Prices</a>
            <a href="#team">Team</a>
            <a href="#upkeep">Upkeep</a>
            <a className={s.headBook} href="#book">
              Book
            </a>
          </nav>
        </header>

        <main>
          <Hero />
          <Prices />

          <section className={s.patch} aria-labelledby="patch-title">
            <h2 id="patch-title">
              <b>48</b> hours before, a patch test
            </h2>
            <div>
              <p>
                Hair colour can cause an allergic reaction, and it can start after years without
                trouble. So we test every new client, and anyone who has been away for six months.
              </p>
              <p>
                We dab a little colour behind your ear. Leave it alone for two days. If it itches,
                burns, swells or turns red, rinse it off, call us, and do not colour your hair.
              </p>
              <p>
                If your face swells or you find it hard to breathe, call 999. Tell us if you have
                ever reacted to dye or had a black henna tattoo. We do not colour hair for under
                16s.
              </p>
            </div>
          </section>

          <Team />
          <Upkeep />
          <Book />

          <section className={s.policy} aria-labelledby="policy-title">
            <div>
              <h2 id="policy-title">If you cannot make it</h2>
              <p>
                Colour appointments hold a £30 deposit, which comes off your bill. Consultations
                need none.
              </p>
            </div>
            <ol>
              <li>
                <h3>More than 48 hours before</h3>
                <p>Move or cancel freely. All £30 comes back.</p>
              </li>
              <li>
                <h3>48 to 24 hours</h3>
                <p>Moving is free. If you cancel, £15 comes back.</p>
              </li>
              <li>
                <h3>Less than 24 hours</h3>
                <p>We keep the £30. It pays the stylist who waited.</p>
              </li>
            </ol>
            <p>
              If your patch test reacts, or if we have to cancel, you always get the full £30 back.
            </p>
          </section>
        </main>

        <footer className={s.footer}>
          <p className={s.footBrand}>Second Shade</p>
          <address>
            14 Mallow Street
            <br />
            Otterleigh
          </address>
          <p>
            Tuesday to Friday, 9:00 to 18:00
            <br />
            Saturday, 9:00 to 17:00
          </p>
          <p className={s.contact}>
            <a href="tel:+441632960746">01632 960746</a>
            <a href="mailto:hello@secondshade.example">hello@secondshade.example</a>
          </p>
        </footer>
      </div>
    </ColourProvider>
  );
}
