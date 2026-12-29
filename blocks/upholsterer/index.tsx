import { Alegreya_Sans, Gilda_Display } from "next/font/google";
import type { CSSProperties } from "react";
import { Before } from "./before";
import { ChairDefs } from "./chair";
import { PHONE, TEL } from "./data";
import { Envelope } from "./envelope";
import { FabricDefs } from "./fabrics";
import { Fillings } from "./filling";
import { Hero } from "./hero";
import { Layers } from "./layers";
import { Quote } from "./quote";
import { HeaderQuote, ShopProvider } from "./shop";
import s from "./upholsterer.module.css";
import { Van } from "./van";

const display = Gilda_Display({ subsets: ["latin"], weight: "400" });
const body = Alegreya_Sans({ subsets: ["latin"], weight: ["400", "500", "700"] });

const theme = {
  "--sec-bg": "#f8f8f3",
  "--sec-fg": "#232b14",
  "--sec-muted": "#56604a",
  "--sec-accent": "#a8132f",
  "--sec-accent-fg": "#ffffff",
  "--sec-accent-deep": "#860c23",
  "--sec-moss": "#4f6e1a",
  "--sec-moss-deep": "#3a5311",
  "--sec-moss-pale": "#dfe7c8",
  "--sec-on-moss": "#f8f8f3",
  "--sec-line": "#bcc4ab",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function UpholstererPage() {
  return (
    <ShopProvider>
      <div className={s.root} style={theme} id="top">
        <FabricDefs />
        <ChairDefs />
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Underhay
          </a>
          <nav aria-label="Page">
            <a href="#inside">Inside a chair</a>
            <a href="#van">Van days</a>
            <a href="#samples">Samples</a>
            <a href="#visit">Visit</a>
          </nav>
          <HeaderQuote />
        </header>
        <main>
          <Hero />
          <Quote />
          <Layers />
          <Fillings />
          <Before />
          <Van />
          <Envelope />
        </main>
        <footer className={s.footer} id="visit">
          <p className={s.sign}>Bring a cushion, stay for tea.</p>
          <address>
            Underhay Upholstery
            <br />6 Webbing Yard, Averley
          </address>
          <p>
            Tuesday to Friday, 8 to 5
            <br />
            Saturday, 9 to 1
          </p>
          <p>
            <a href={TEL}>{PHONE}</a>
            <a href="mailto:workshop@underhay.example">workshop@underhay.example</a>
          </p>
        </footer>
      </div>
    </ShopProvider>
  );
}
