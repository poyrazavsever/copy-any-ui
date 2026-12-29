import { Krona_One, Sometype_Mono, Work_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { CoverDefs } from "./covers";
import { Deck } from "./deck";
import { Fridays } from "./fridays";
import { Gigs } from "./gigs";
import { Hero } from "./hero";
import { Listening } from "./listening";
import s from "./record-store.module.css";
import { Sell } from "./sell";
import { FREE_POST, PHONE, PHONE_LINK, postRates } from "./shop";

const display = Krona_One({ subsets: ["latin"], weight: "400" });
const mono = Sometype_Mono({ subsets: ["latin"], weight: ["400", "600"] });
const body = Work_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });

const theme = {
  "--sec-bg": "#cdd2d6",
  "--sec-fg": "#14173a",
  "--sec-muted": "#41465f",
  "--sec-accent": "#2027d8",
  "--sec-accent-fg": "#ffffff",
  "--sec-accent-soft": "#cfd3ff",
  "--sec-orange": "#ff5c1a",
  "--sec-orange-mid": "#dd4408",
  "--sec-orange-deep": "#8f2a04",
  "--sec-sheet": "#e6e9eb",
  "--sec-floor": "#b4bbc1",
  "--sec-line": "#989fa9",
  "--font-display": display.style.fontFamily,
  "--font-mono": mono.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function RecordStorePage() {
  return (
    <div className={s.root} style={theme} id="top">
      <CoverDefs />
      <header className={s.header}>
        <a className={s.brand} href="#top">
          Leadout Records
        </a>
        <nav aria-label="Main">
          <a href="#sell">Sell yours</a>
          <a href="#fridays">Fridays</a>
          <a href="#listening">Listen</a>
          <a href="#service">Turntables</a>
          <a href="#gigs">Gigs</a>
          <a href="#visit">Visit</a>
        </nav>
        <p>Tue to Sat, 10:00 to 18:00</p>
      </header>
      <main>
        <Hero />
        <Sell />
        <Fridays />
        <Listening />
        <Deck />
        <Gigs />
      </main>
      <footer className={s.end} id="visit">
        <section aria-labelledby="rs-visit">
          <h2 id="rs-visit">8 Pulley Street, Cressmouth</h2>
          <p>
            Down the steps next to the key cutter. The number 6 bus stops at the top of the street.
          </p>
          <dl className={s.rows}>
            <div>
              <dt>Tuesday to Saturday</dt>
              <dd>10:00 to 18:00</dd>
            </div>
            <div>
              <dt>Sunday and Monday</dt>
              <dd>Closed</dd>
            </div>
          </dl>
          <p className={s.contact}>
            <a href={PHONE_LINK}>{PHONE}</a>
            <a href="mailto:hello@leadout.example">hello@leadout.example</a>
          </p>
        </section>
        <section aria-labelledby="rs-post">
          <h2 id="rs-post">Or by post</h2>
          <p>
            Packed between two stiff cards, with the record outside its sleeve so the seams stay
            whole. Sent Tuesday and Friday, UK only.
          </p>
          <dl className={s.rows}>
            {postRates.map((r) => (
              <div key={r.label}>
                <dt>{r.label}</dt>
                <dd>£{r.price.toFixed(2)}</dd>
              </div>
            ))}
            <div>
              <dt>Orders from £{FREE_POST}</dt>
              <dd>Free</dd>
            </div>
          </dl>
          <p>Graded it wrong? Send it back within 14 days, we pay the return.</p>
        </section>
      </footer>
    </div>
  );
}
