import { Anybody, Hanken_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import { ArtDefs, FishArt, Ice, Imprint } from "./art";
import { Counter } from "./counter";
import s from "./fish-market.module.css";
import { ParcelLink, ParcelProvider } from "./parcel";
import { Pickup } from "./pickup";
import { Restaurants, Season } from "./season";
import { FISH, LUNCH, pounds } from "./shop";

const display = Anybody({ subsets: ["latin"], axes: ["wdth"] });
const body = Hanken_Grotesk({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#f4fafd",
  "--sec-fg": "#0b2545",
  "--sec-muted": "#456180",
  "--sec-accent": "#ff7d68",
  "--sec-accent-fg": "#0b2545",
  "--sec-ice": "#d9ebf6",
  "--sec-line": "#b5d0e2",
  "--sec-paper": "#ffffff",
  "--sec-on-dark": "#b9d2e6",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function FishMarketPage() {
  return (
    <ParcelProvider>
      <div className={s.root} style={theme} id="top">
        <ArtDefs />
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Loveday Fish
          </a>
          <nav aria-label="Page">
            <a href="#season">Season</a>
            <a href="#lunch">Lunch</a>
            <a href="#restaurants">Restaurants</a>
            <a href="#visit">Open 8:00 to 16:00</a>
          </nav>
          <ParcelLink />
        </header>

        <main>
          <Counter />
          <Pickup />

          <section className={s.kilo} aria-labelledby="kilo-title">
            <h2 id="kilo-title">What a kilo of bass becomes</h2>
            <ol>
              <li>
                <b>1,000 g</b>
                <FishArt id="bass" />
                <p>Whole, as it came off the boat. This is the weight you pay for.</p>
              </li>
              <li>
                <b>880 g</b>
                <svg viewBox="0 0 420 150" aria-hidden="true">
                  <use href="#fm-bass" />
                  <path
                    d="M104 117Q160 100 226 110Q166 122 104 117Z"
                    fill="#e2707a"
                    stroke="#0b2545"
                    strokeWidth="2"
                  />
                </svg>
                <p>Gutted and scaled, head on. Ready for the oven.</p>
              </li>
              <li>
                <b>450 g</b>
                <span className={s.fillets}>
                  <svg viewBox="0 0 330 110" aria-hidden="true">
                    <use href="#fm-fillet" />
                  </svg>
                  <svg viewBox="0 0 330 110" aria-hidden="true">
                    <use href="#fm-fillet" />
                  </svg>
                </span>
                <p>Two fillets, pin bones out. Ask for the head and bones, they make good stock.</p>
              </li>
            </ol>
            <p className={s.note}>
              Weights are about right for most bass. Yours may differ a little.
            </p>
          </section>

          <Season />

          <section className={s.lunch} id="lunch" aria-labelledby="lunch-title">
            <div>
              <h2 id="lunch-title">Lunch, twelve to two</h2>
              <p>
                Six stools by the window, Tuesday to Saturday. No booking. When the pan is empty, it
                is empty.
              </p>
            </div>
            <ul>
              {LUNCH.map((d) => (
                <li key={d.name}>
                  <h3>{d.name}</h3>
                  <b>{pounds(d.price)}</b>
                  <p>
                    {d.text}
                    <span>Contains: {d.has.toLowerCase()}</span>
                  </p>
                  <FishArt id={d.fish} />
                </li>
              ))}
            </ul>
            <p className={s.allergy}>
              One small kitchen cooks fish, shellfish and flour side by side. Tell us about an
              allergy before you order.
            </p>
          </section>

          <Restaurants />
        </main>

        <footer className={s.footer} id="visit">
          <Ice className={s.ice} />
          <div className={s.visit}>
            <h2>By closing time, only the ice is left</h2>
            <address>
              3 Slipway Hill, Polgarrow
              <br />
              <a href="tel:+441632960652">01632 960652</a>
              <br />
              <a href="mailto:morning@lovedayfish.example">morning@lovedayfish.example</a>
            </address>
            <dl>
              <div>
                <dt>Tuesday to Friday</dt>
                <dd>8:00 to 16:00</dd>
              </div>
              <div>
                <dt>Saturday</dt>
                <dd>8:00 to 14:00</dd>
              </div>
              <div>
                <dt>Sunday and Monday</dt>
                <dd>Closed</dd>
              </div>
            </dl>
          </div>
          <div className={s.gone}>
            {FISH.map((f) => (
              <span key={f.id} data-fish={f.id}>
                <Imprint id={f.id} className={s.imprint} />
              </span>
            ))}
          </div>
        </footer>
      </div>
    </ParcelProvider>
  );
}
