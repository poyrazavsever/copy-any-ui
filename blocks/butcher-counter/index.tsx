import { Bitter, Work_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { ArtDefs } from "./art";
import s from "./butcher-counter.module.css";
import { Collect } from "./collect";
import { Counter, Scale } from "./counter";
import { OrderProvider } from "./order";
import { AskFor, Hours, OrderLink, Roasts, Sausages } from "./week";

const display = Bitter({ subsets: ["latin"], weight: ["700", "800"] });
const body = Work_Sans({ subsets: ["latin"], weight: ["400", "500", "600"] });

const theme = {
  "--sec-bg": "#fff5f4",
  "--sec-fg": "#4a0e19",
  "--sec-muted": "#7a434d",
  "--sec-accent": "#1b4d9e",
  "--sec-accent-fg": "#ffffff",
  "--sec-accent-deep": "#123a7c",
  "--sec-accent-soft": "#d5e2f7",
  "--sec-pink": "#fadcdb",
  "--sec-line": "#e9c6c6",
  "--sec-on-dark": "#f6cfd0",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function ButcherCounterPage() {
  return (
    <OrderProvider>
      <div className={s.root} style={theme} id="top">
        <ArtDefs />
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Pell &amp; Daughter
          </a>
          <nav aria-label="Page">
            <a href="#roasts">Weekend roast</a>
            <a href="#sausages">Sausages</a>
            <a href="#ask">What to ask for</a>
            <a href="#hours">Hours</a>
          </nav>
          <OrderLink />
        </header>

        <main>
          <div className={s.hero}>
            <Counter />
            <Scale />
          </div>
          <Roasts />
          <Sausages />
          <AskFor />
          <Collect />
        </main>

        <footer className={s.footer} id="hours">
          <div className={s.visit}>
            <h2>Come to the counter</h2>
            <address>
              14 Tanner Row, Wexcombe
              <br />
              <a href="tel:+441632960418">01632 960418</a>
              <br />
              <a href="mailto:ruth@pellanddaughter.example">ruth@pellanddaughter.example</a>
            </address>
            <p>
              Bring your own tub and we will fill it. Bones for the dog are free, just ask Ruth.
            </p>
          </div>
          <Hours />
        </footer>
      </div>
    </OrderProvider>
  );
}
