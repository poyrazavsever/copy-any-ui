import { Bodoni_Moda, Karla } from "next/font/google";
import type { CSSProperties } from "react";
import { Book } from "./book";
import { Finder } from "./finder";
import { Hero } from "./hero";
import { Home } from "./home";
import { Plates } from "./plates";
import { BarProvider } from "./shop";
import { Thursdays } from "./thursdays";
import s from "./wine-bar.module.css";
import { pounds } from "./wines";

const display = Bodoni_Moda({ subsets: ["latin"], weight: "variable", axes: ["opsz"] });
const body = Karla({ subsets: ["latin"], weight: "variable" });

const theme = {
  "--page-bg": "#ffffff",
  "--page-fg": "#0f3d2e",
  "--page-muted": "#47645a",
  "--page-accent": "#a8123e",
  "--page-accent-fg": "#ffffff",
  "--page-straw": "#f4efc9",
  "--page-straw-edge": "#e6dfa9",
  "--page-blush": "#f9dfe4",
  "--page-line": "#cfdbd5",
  "--page-shadow": "#57501f",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const soft = [
  {
    name: "Quince and verjuice",
    what: "Sour and still, over one large piece of ice",
    pence: 450,
  },
  {
    name: "Cold oolong, black grape",
    what: "With the dry finish that you miss in juice",
    pence: 500,
  },
  {
    name: "Riesling without the alcohol",
    what: "Under 0.5%, from the Mosel, lightly sparkling",
    pence: 550,
  },
];

export default function WineBarPage() {
  return (
    <BarProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Eight Open
          </a>
          <nav aria-label="Main">
            <a href="#find">Find your glass</a>
            <a href="#plates">Plates</a>
            <a href="#home">Bottles to go</a>
            <a href="#thursdays">Thursdays</a>
          </nav>
          <a className={s.button} href="#book">
            Book a table
          </a>
        </header>
        <main>
          <Hero />
          <Finder />
          <Plates />
          <section className={s.soft} aria-labelledby="wb-soft">
            <h2 id="wb-soft">Not drinking? Same glass, same care</h2>
            <ul>
              {soft.map((d) => (
                <li key={d.name}>
                  <b>{d.name}</b>
                  <span>{d.what}</span>
                  <span className={s.sum}>{pounds(d.pence)}</span>
                </li>
              ))}
            </ul>
          </section>
          <Home />
          <Thursdays />
          <Book />
        </main>
        <footer className={s.footer}>
          <p className={s.way}>
            Out of the station, over the footbridge, left at the clock. Six minutes, and the door is
            green.
          </p>
          <address>
            27 Fennel Row, Larkstow
            <br />
            <a href="tel:+441632960852">01632 960852</a>
            <br />
            <a href="mailto:hello@eightopen.example">hello@eightopen.example</a>
          </address>
          <p>
            We serve and sell alcohol to adults of 18 and over, and we ask for ID. Tap water is
            always free, and we are glad to call you a taxi.
          </p>
        </footer>
      </div>
    </BarProvider>
  );
}
