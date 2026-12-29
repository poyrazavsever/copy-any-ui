import { Chakra_Petch, Public_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { PlainSide } from "./car";
import { Drawing, Estimate } from "./hero";
import { LineBand } from "./line-band";
import s from "./panel-beater.module.css";
import { Papers } from "./papers";
import { Dock, Photos } from "./photos";
import { ShopProvider } from "./shop-context";
import { Swatches } from "./swatches";

const display = Chakra_Petch({ subsets: ["latin"], weight: ["500", "600"] });
const body = Public_Sans({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#e6e3dd",
  "--sec-fg": "#123a2c",
  "--sec-muted": "#465c51",
  "--sec-accent": "#f26a2e",
  "--sec-accent-fg": "#0c2c20",
  "--sec-paper": "#f6f4f0",
  "--sec-line": "#b7b9ae",
  "--sec-glass": "#bccac1",
  "--sec-deep": "#0e3628",
  "--sec-deep-fg": "#f1f2ec",
  "--sec-deep-muted": "#b3c8bc",
  "--sec-mix-yellow": "#f1762f",
  "--sec-mix-red": "#ee6534",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

/** Six stations of a dented rear wing. Start and length in working hours, nine to a day. */
const STATIONS = [
  ["Look and write down", "Photos, measurements, your price in writing.", "Day 1, 8:00", 0, 1],
  ["Strip and pull", "Trim off, dent out, lamp on.", "Day 1, 9:00", 1, 3.5],
  ["Fill and sand", "A thin skin of filler, sanded by hand.", "Day 1, 13:00", 5, 3.5],
  ["Primer", "The orange coat. It dries, we sand it flat.", "Day 2, 8:00", 9, 3],
  ["Colour and lacquer", "In the booth, dust out, heat on.", "Day 2, 13:00", 14, 4],
  ["Polish and check", "Lamp on again, with you if you like.", "Day 3, 8:00", 18, 4],
] as const;

export default function PanelBeaterPage() {
  return (
    <ShopProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Dunnock Bodywork
          </a>
          <nav aria-label="Main">
            <a href="#repair">The repair</a>
            <a href="#loan">Loan car</a>
            <a href="#insurers">Insurers</a>
          </nav>
          <a className={s.phone} href="tel:+441632960913">
            01632 960913
          </a>
        </header>

        <main>
          <div className={s.hero}>
            <div className={s.heroText}>
              <h1>Tap the dent, see the price</h1>
              <p>Body and paint shop in Brackenholt. Open Monday to Friday, 8:00 to 17:00.</p>
            </div>
            <Drawing />
            <Estimate />
          </div>

          <LineBand />

          <section className={s.stations} id="repair" aria-labelledby="repair-title">
            <h2 id="repair-title">A dented rear wing takes three days</h2>
            <div className={s.days} aria-hidden="true">
              <span>Day 1</span>
              <span>Day 2</span>
              <span>Day 3</span>
            </div>
            <ol>
              {STATIONS.map(([name, text, time, start, length]) => (
                <li
                  key={name}
                  data-late={start > 4 || undefined}
                  data-primer={name === "Primer" || undefined}
                  style={{ "--start": start / 27, "--length": length / 27 } as CSSProperties}
                >
                  <h3>{name}</h3>
                  <p>{text}</p>
                  <span>{time}</span>
                  <div aria-hidden="true" />
                </li>
              ))}
            </ol>
            <p className={s.collect}>
              Collect it on day 3 from 13:00. More panels share the booth, so two rarely take twice
              as long.
            </p>
          </section>

          <Swatches />

          <section className={s.loan} id="loan" aria-labelledby="loan-title">
            <h2 id="loan-title">Meanwhile, drive ours</h2>
            <svg
              viewBox="0 0 860 290"
              role="img"
              aria-label="The loan car, a small green hatchback"
            >
              <path className={s.ground} d="M-2000 280.5H2860" />
              <PlainSide />
            </svg>
            <dl>
              <div>
                <dt>Free</dt>
                <dd>for as long as your car is with us</dd>
              </div>
              <div>
                <dt>Age 23</dt>
                <dd>and two years with a full licence</dd>
              </div>
              <div>
                <dt>£250</dt>
                <dd>excess if you bring it back with a dent</dd>
              </div>
            </dl>
          </section>

          <section className={s.guarantee} aria-labelledby="guarantee-title">
            <h2 id="guarantee-title">
              <span>5 years</span> on paint and labour
            </h2>
            <div>
              <p>
                If the paint peels, bubbles or fades where we worked, we do it again and you pay
                nothing. It is on your invoice, and it stays with the car when you sell it.
              </p>
              <p>
                Not covered: stone chips, new knocks, and rust that was there before. If we find
                rust we show you first.
              </p>
            </div>
          </section>

          <Papers />
          <Photos />
        </main>

        <footer className={s.footer}>
          <p className={s.footBrand}>Dunnock Bodywork</p>
          <address>
            4 Tarrant Yard
            <br />
            Brackenholt
          </address>
          <p>
            Monday to Friday, 8:00 to 17:00
            <br />
            Collection until 18:00
          </p>
          <p>
            <a href="tel:+441632960913">01632 960913</a>
            <a href="mailto:hello@dunnock.example">hello@dunnock.example</a>
          </p>
        </footer>
        <Dock />
      </div>
    </ShopProvider>
  );
}
