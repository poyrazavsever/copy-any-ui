import { Urbanist } from "next/font/google";
import type { CSSProperties } from "react";
import { Book } from "./book";
import { FIRST, PRICE } from "./data";
import { Lake } from "./lake";
import s from "./lake-sauna.module.css";
import { Round } from "./round";
import { Thermometer } from "./thermometer";
import { WaterProvider } from "./water";

const urbanist = Urbanist({ subsets: ["latin"] });

const theme = {
  "--page-bg": "#c0380b",
  "--page-fg": "#fff4ec",
  "--page-muted": "#ffdcc6",
  "--page-accent": "#ffc38a",
  "--page-accent-fg": "#3b1006",
  "--page-wood": "#6f2413",
  "--page-dusk": "#43233a",
  "--page-night": "#173851",
  "--page-deep": "#04293c",
  "--page-ice": "#b9ecf7",
  "--page-towel": "#ff7a2f",
  "--font-display": urbanist.style.fontFamily,
  "--font-body": urbanist.style.fontFamily,
} as CSSProperties;

const PRICES = [
  { euro: PRICE.seat, name: "A seat", text: "Two hours, shared, tea and blanket with it" },
  { euro: PRICE.hut, name: "The hut", text: "Two hours for up to eight, and only you" },
  { euro: PRICE.card, name: "Ten seats", text: "A card for a winter. Lend it to anybody" },
  { euro: PRICE.towel, name: "A towel", text: "Ours, large, washed and dried on the line" },
];

const WAY = [
  { far: "0 min", text: "Varn station, every half hour. Go out on the lake side." },
  { far: "4 min", text: "Left at the old weir, then the gravel path." },
  { far: "11 min", text: "The path ends at the water. So do the street lamps: bring a torch." },
  { far: "12 min", text: "The jetty. Knock, somebody is always feeding the stove." },
];

export default function LakeSaunaPage() {
  return (
    <WaterProvider>
      <div className={s.root} style={theme}>
        <Thermometer />
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Varn Sauna
          </a>
          <nav aria-label="Main">
            <a href="#round">A round</a>
            <a href="#first">First time</a>
            <a href="#prices">Prices</a>
            <a href="#water">The water</a>
            <a href="#book">Book</a>
          </nav>
        </header>

        <main id="top">
          <section className={s.hero}>
            <div className={s.photo}>
              {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
              <img
                src="/blocks/lake-sauna/hut.webp"
                alt="A wooden hut on stilts over a green lake, rowing boats beside it, mountains behind"
                width={1400}
                height={1100}
              />
            </div>
            <h1>Hot, cold, again</h1>
            <div className={s.lead}>
              <p>Ninety degrees by wood fire, then the ladder into the lake. Bring a towel.</p>
              <a className={s.button} href="#book">
                Choose an hour
              </a>
            </div>
          </section>

          <Round />

          <section className={s.first} id="first" aria-labelledby="first-title">
            <h2 id="first-title">If it is your first time</h2>
            <ol>
              {FIRST.map(([what, why]) => (
                <li key={what}>
                  <h3>{what}</h3>
                  <p>{why}</p>
                </li>
              ))}
            </ol>
          </section>

          <Book />

          <section className={s.prices} id="prices" aria-labelledby="prices-title">
            <h2 id="prices-title">Prices</h2>
            <dl>
              {PRICES.map((p) => (
                <div key={p.name}>
                  <dt>{p.name}</dt>
                  <dd className={s.euro}>€{p.euro}</dd>
                  <dd>{p.text}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className={s.rules} aria-labelledby="rules-title">
            <h2 id="rules-title">House rules, all six</h2>
            <ul>
              <li>Swimwear or a towel, as you like.</li>
              <li>Talk, but so that one could sleep.</li>
              <li>No phones past the door.</li>
              <li>Nothing stronger than tea before the water.</li>
              <li>Two at the ladder, always.</li>
              <li>Last one out puts a log on.</li>
            </ul>
            <p>
              <b>Heart trouble, high blood pressure, or pregnant?</b> Please ask your doctor first.
              If you feel dizzy, go out, sit down and tell us.
            </p>
          </section>

          <Lake />

          <section className={s.way} id="way" aria-labelledby="way-title">
            <h2 id="way-title">Twelve minutes on foot</h2>
            <ol>
              {WAY.map((w) => (
                <li key={w.far}>
                  <b>{w.far}</b>
                  <p>{w.text}</p>
                </li>
              ))}
            </ol>
          </section>
        </main>

        <footer className={s.footer}>
          <p className={s.brand}>Varn Sauna</p>
          <address>Jetty 3, Lake Varn. Thursday to Sunday, 10:00 to 22:00</address>
          <a href="mailto:stove@varnsauna.example">stove@varnsauna.example</a>
        </footer>
      </div>
    </WaterProvider>
  );
}
