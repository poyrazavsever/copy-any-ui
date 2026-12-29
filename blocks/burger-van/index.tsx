import { Archivo_Narrow, Bowlby_One } from "next/font/google";
import type { CSSProperties } from "react";
import { BasketProvider } from "./basket";
import s from "./burger-van.module.css";
import { Menu } from "./menu";
import { Order } from "./order";
import { Party } from "./party";
import { Sources } from "./sources";
import { Town } from "./town";

const display = Bowlby_One({ subsets: ["latin"], weight: "400" });
const body = Archivo_Narrow({ subsets: ["latin"], weight: ["500", "700"] });

const theme = {
  "--sec-bg": "#f6b91f",
  "--sec-fg": "#3a1d12",
  "--sec-muted": "#6b4a3a",
  "--sec-accent": "#c5221c",
  "--sec-accent-fg": "#ffffff",
  "--sec-paper": "#ffffff",
  "--sec-deep": "#e5a30c",
  "--sec-roof": "#c98707",
  "--sec-line": "#e2d9d2",
  "--sec-on-dark": "#e9d9cd",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function BurgerVanPage() {
  return (
    <BasketProvider>
      <div className={s.root} style={theme}>
        <header className={s.header}>
          <a className={s.brand} href="#where">
            Honk Burgers
          </a>
          <nav aria-label="Page">
            <a href="#menu">Menu</a>
            <a href="#party">Rent the van</a>
            <a className={s.headOrder} href="#order">
              Order ahead
            </a>
          </nav>
        </header>

        <main>
          <Town />
          <Menu />
          <Order />
          <Party />
          <Sources />

          <section className={s.know} aria-labelledby="know-title">
            <h2 id="know-title">Before you walk over</h2>
            <dl>
              <div>
                <dt>Paying</dt>
                <dd>Card, phone or cash. We carry change for a twenty.</dd>
              </div>
              <div>
                <dt>Rain</dt>
                <dd>We stay open. In strong wind the hatch has to shut, and this page says so.</dd>
              </div>
              <div>
                <dt>Sold out</dt>
                <dd>Buns come once a day. When the last one goes, we drive home.</dd>
              </div>
              <div>
                <dt>Lost?</dt>
                <dd>
                  Ring the van on <a href="tel:01632960371">01632 960371</a>. If nobody answers, we
                  are flipping.
                </dd>
              </div>
            </dl>
          </section>
        </main>

        <footer className={s.footer}>
          <p>Honk Burgers, Unit 3, Farrier Yard, Stavering</p>
          <p>
            Lotte Brandt and Femi Sorel, since 2017. <a href="#where">Back to the map</a>
          </p>
        </footer>
      </div>
    </BasketProvider>
  );
}
