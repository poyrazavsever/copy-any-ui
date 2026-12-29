import { Nunito_Sans, Young_Serif } from "next/font/google";
import type { CSSProperties } from "react";
import { BerrySymbol } from "./cake-drawing";
import { Dates } from "./dates";
import { Delivery } from "./delivery";
import { MadeBefore } from "./made-before";
import { Maker } from "./maker";
import { Order } from "./order";
import s from "./patisserie-cake.module.css";
import { ShopProvider } from "./shop";
import { Storing } from "./storing";
import { Tasting } from "./tasting";

const display = Young_Serif({ subsets: ["latin"], weight: "400" });
const body = Nunito_Sans({ subsets: ["latin"], weight: ["400", "600", "700"] });

const theme = {
  "--sec-bg": "#c9dc9f",
  "--sec-pale": "#edf4da",
  "--sec-fg": "#3b1228",
  "--sec-muted": "#603a4c",
  "--sec-line": "#9db273",
  "--sec-accent": "#b3134b",
  "--sec-accent-fg": "#fff5e8",
  "--sec-deep": "#3b1228",
  "--sec-deeper": "#2c0c1d",
  "--sec-ledge": "#64294a",
  "--sec-on-deep": "#e6d3d5",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function PatisserieCakePage() {
  return (
    <ShopProvider>
      <div className={s.root} style={theme} id="top">
        <BerrySymbol />
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Thackaberry Cakes
          </a>
          <nav aria-label="Page">
            <a href="#cakes">Made before</a>
            <a href="#tasting">Tasting box</a>
            <a href="#delivery">Delivery</a>
            <a href="#dates">Dates</a>
            <a href="#storing">Storing</a>
          </nav>
          <a className={s.phone} href="tel:+441632960635">
            01632 960635
          </a>
        </header>
        <main>
          <Maker />
          <MadeBefore />
          <Tasting />
          <Delivery />
          <Dates />
          <Storing />
        </main>
        <footer className={s.footer}>
          <p className={s.sign}>Come and smell the oven</p>
          <address>
            Thackaberry Cakes
            <br />3 Sieve Yard, Brindlecombe
          </address>
          <p>
            Tuesday to Friday, 9:00 to 17:30
            <br />
            Saturday, 9:00 to 15:00
          </p>
          <p>
            <a href="tel:+441632960635">01632 960635</a>
            <br />
            <a href="mailto:hello@thackaberry.example">hello@thackaberry.example</a>
          </p>
        </footer>
        <Order />
      </div>
    </ShopProvider>
  );
}
