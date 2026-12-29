import { DM_Mono, DM_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./dry-cleaner.module.css";
import { half, IRONING, IRONING_DAYS, PIECES, pounds } from "./goods";
import { Lookup } from "./lookup";
import { Pin } from "./pin";
import { Rail } from "./rail";
import { Round } from "./round";
import { Stains } from "./stains";
import { Ticket, TicketStub } from "./ticket";
import { TicketProvider } from "./ticket-context";

const sans = DM_Sans({ subsets: ["latin"], weight: ["400", "500", "600"] });
const mono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"] });

const theme = {
  "--page-bg": "#f1fbf7",
  "--page-fg": "#0e3b3f",
  "--page-muted": "#40686a",
  "--page-accent": "#ff9dbc",
  "--page-accent-fg": "#0e3b3f",
  "--page-accent-soft": "#ffc6d8",
  "--page-line": "#bcdcd3",
  "--page-cloth": "#ffffff",
  "--page-deep": "#0e3b3f",
  "--page-on-deep": "#f1fbf7",
  "--page-dim-on-deep": "#8fc3ba",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
  "--font-mono": mono.style.fontFamily,
} as CSSProperties;

function PriceRow({
  name,
  care,
  price,
  days,
  express,
}: {
  name: string;
  care: string;
  price: number;
  days: number;
  express: boolean;
}) {
  return (
    <tr>
      <th scope="row">
        {name} <span>{care}</span>
      </th>
      <td>{pounds(price)}</td>
      <td>{days} days</td>
      <td>{express ? pounds(price + half(price)) : <span>No express</span>}</td>
    </tr>
  );
}

export default function DryCleanerPage() {
  return (
    <TicketProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top">
            <Pin /> Pinfold
          </a>
          <nav aria-label="Main">
            <a href="#prices">Prices</a>
            <a href="#stains">Stains</a>
            <a href="#round">Pickup round</a>
            <a href="#lookup">Is it ready?</a>
            <a href="#visit">Hours</a>
          </nav>
          <TicketStub />
        </header>

        <main>
          <section className={s.hero} aria-labelledby="hero-title">
            <div className={s.heroHead}>
              <h1 id="hero-title">In on Tuesday, ready by Friday</h1>
              <p>
                Dry cleaning and ironing at 6 Bobbin Street, Harrowmere. Tap what you are bringing.
              </p>
            </div>
            <Rail />
            <Ticket />
          </section>

          <section className={s.prices} id="prices" aria-labelledby="prices-title">
            <div>
              <h2 id="prices-title">What it costs</h2>
              <p>
                Normal takes three open days, big or delicate things five. Express is ready the next
                open day and costs half again.
              </p>
            </div>
            <table>
              <thead>
                <tr>
                  <th scope="col">Cleaned and pressed</th>
                  <th scope="col">Normal</th>
                  <th scope="col">Ready in</th>
                  <th scope="col">Express</th>
                </tr>
              </thead>
              <tbody>
                {PIECES.map((piece) => (
                  <PriceRow key={piece.id} {...piece} />
                ))}
              </tbody>
              <tbody>
                <tr>
                  <th scope="rowgroup" colSpan={4}>
                    Ironing only
                  </th>
                </tr>
                {IRONING.map((item) => (
                  <PriceRow key={item.name} {...item} days={IRONING_DAYS} express />
                ))}
              </tbody>
            </table>
          </section>

          <Stains />
          <Round />
          <Lookup />

          <section className={s.visit} id="visit" aria-labelledby="visit-title">
            <h2 id="visit-title">6 Bobbin Street, next to the baker</h2>
            <dl>
              <div>
                <dt>Monday to Friday</dt>
                <dd>7:30 to 18:30</dd>
              </div>
              <div>
                <dt>Saturday</dt>
                <dd>8:00 to 16:00</dd>
              </div>
              <div>
                <dt>Sunday</dt>
                <dd>Closed</dd>
              </div>
            </dl>
            <div className={s.honest}>
              <p>
                We look at every piece with you at the counter. If a stain is old or the cloth is
                weak, we say so before we start, and you decide.
              </p>
              <p>
                <a href="tel:01632960418">01632 960418</a>
                <a href="mailto:counter@pinfold.example">counter@pinfold.example</a>
              </p>
            </div>
          </section>
        </main>

        <footer className={s.footer}>
          <p>Pinfold Dry Cleaning and Ironing, Harrowmere</p>
          <p>Please bring your ticket. We keep finished things for three months.</p>
        </footer>
      </div>
    </TicketProvider>
  );
}
