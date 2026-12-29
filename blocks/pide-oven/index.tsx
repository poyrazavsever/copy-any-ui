import { Lilita_One, Nunito } from "next/font/google";
import type { CSSProperties } from "react";
import { ArtDefs } from "./art";
import { BasketProvider, Dock, OrderLink } from "./basket";
import { Branches } from "./branches";
import { HalfAndHalf } from "./half";
import { Menu } from "./menu";
import { Oven } from "./oven";
import { Pickup } from "./pickup";
import s from "./pide-oven.module.css";
import { HOURS } from "./shop";
import { Sides } from "./sides";
import { FootballTray } from "./tray";

const display = Lilita_One({ subsets: ["latin", "latin-ext"], weight: "400" });
const body = Nunito({ subsets: ["latin", "latin-ext"], weight: ["500", "700", "900"] });

const theme = {
  "--sec-bg": "#007f8b",
  "--sec-tile": "#007783",
  "--sec-grout": "#128b96",
  "--sec-fg": "#fffaf0",
  "--sec-paper": "#fff9ec",
  "--sec-ink": "#0b3a42",
  "--sec-muted": "#41646a",
  "--sec-accent": "#ffb71b",
  "--sec-accent-fg": "#0b3a42",
  "--sec-line": "#d9d8c6",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function PideOvenPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <BasketProvider>
        <ArtDefs />
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Kürek
          </a>
          <nav aria-label="Page">
            <a href="#menu">Menu</a>
            <a href="#half">Half and half</a>
            <a href="#tray">Football tray</a>
            <a href="#branches">Branches</a>
          </nav>
          <OrderLink />
        </header>
        <main>
          <Oven />
          <Menu />
          <Pickup />
          <HalfAndHalf />
          <Sides />
          <FootballTray />
          <Branches />
        </main>
        <footer className={s.footer}>
          <p className={s.footBrand}>Kürek</p>
          <p>
            In Turkish the word means a baker’s peel, and also an oar. We push boats with it either
            way.
          </p>
          <p>
            Every day, {HOURS}
            <br />
            <a href="mailto:hello@kurek.example">hello@kurek.example</a>
          </p>
        </footer>
        <Dock />
      </BasketProvider>
    </div>
  );
}
