import {
  Antonio,
  Bodoni_Moda,
  Calistoga,
  DM_Mono,
  Unbounded,
  Wix_Madefor_Text,
} from "next/font/google";
import type { CSSProperties } from "react";
import s from "./bookshop.module.css";
import { Children } from "./children";
import { Choice } from "./choice";
import { Evenings } from "./evenings";
import { Wall } from "./hero";
import { Hours } from "./hours";
import { Order } from "./order";
import { SecondHand } from "./second-hand";
import { ShopProvider } from "./shop";
import { Top } from "./top";

const display = Calistoga({ subsets: ["latin"], weight: "400" });
const body = Wix_Madefor_Text({ subsets: ["latin"], weight: ["400", "600", "700"] });
// Four more faces, only for the lettering of the books.
const tall = Antonio({ subsets: ["latin"], weight: "700" });
const wide = Unbounded({ subsets: ["latin"], weight: "700" });
const italic = Bodoni_Moda({ subsets: ["latin"], weight: "700", style: "italic" });
const mono = DM_Mono({ subsets: ["latin"], weight: "500" });

const theme = {
  "--page-bg": "#fff1f3",
  "--page-fg": "#17153b",
  "--page-muted": "#575178",
  "--page-accent": "#2a2fd4",
  "--page-accent-fg": "#ffffff",
  "--page-card": "#ffffff",
  "--page-pink": "#fcd3dd",
  "--page-wall": "#2a2fd4",
  "--page-wall-deep": "#1c1fa3",
  "--page-board": "#5a63f2",
  "--page-night": "#17153b",
  "--page-night-soft": "#312e63",
  "--page-on-dark": "#ffe3ea",
  "--page-on-dark-soft": "#c5c3ee",
  "--page-paper": "#fffaf6",
  "--tomato": "#e8432b",
  "--marigold": "#ffb722",
  "--pink": "#fba9c2",
  "--mint": "#93dcb9",
  "--bottle": "#0c5546",
  "--ink": "#17153b",
  "--white": "#fff6f3",
  "--lilac": "#c4b3f7",
  "--sky": "#93cbff",
  "--wine": "#7c1236",
  "--orange": "#ff8136",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
  "--font-tall": tall.style.fontFamily,
  "--font-wide": wide.style.fontFamily,
  "--font-italic": italic.style.fontFamily,
  "--font-mono": mono.style.fontFamily,
} as CSSProperties;

export default function BookshopPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <ShopProvider>
        <main>
          <section className={s.hero} aria-labelledby="hero-title">
            <Top />
            <div className={s.lead}>
              <h1 id="hero-title">Pull one out</h1>
              <p>
                Read the first page. If it keeps you, it is yours. If not, it goes back and nobody
                minds.
              </p>
            </div>
            <Wall />
          </section>
          <Choice />
          <Evenings />
          <Order />
          <SecondHand />
          <Children />
        </main>
        <Hours />
      </ShopProvider>
    </div>
  );
}
