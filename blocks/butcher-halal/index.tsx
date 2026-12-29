import { Cairo, Changa } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./butcher-halal.module.css";
import { Chooser } from "./chooser";
import { clock, DELIVERY, pounds, WEEK } from "./data";
import { Corner, Eid, Packs, Sizes } from "./sections";
import { BasketButton, ShopProvider } from "./shop";

const display = Changa({ subsets: ["latin", "arabic"], weight: ["500", "700"] });
const body = Cairo({ subsets: ["latin"], weight: ["400", "600", "700"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#0c2f25",
  "--sec-muted": "#456359",
  "--sec-accent": "#00684b",
  "--sec-accent-fg": "#ffffff",
  "--sec-deep": "#00533b",
  "--sec-soft": "#c9e6da",
  "--sec-mint": "#e8f3ee",
  "--sec-line": "#c3d8ce",
  "--sec-pome": "#a50f3b",
  "--sec-pome-deep": "#850a2d",
  "--sec-pome-soft": "#ffd9e1",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

/** The square brackets are for the shop to fill in: nothing here is claimed on its behalf. */
const PAPERS = [
  { name: "Certified by", value: "[Your certifying body]", open: true },
  { name: "Certificate number", value: "[Number, valid until]", open: true },
  { name: "Lamb and goat from", value: "[Farm or abattoir, region]", open: true },
  { name: "Beef from", value: "[Farm or abattoir, region]", open: true },
  { name: "Chicken from", value: "[Farm or abattoir, region]", open: true },
  { name: "In this shop", value: "No pork, no alcohol", open: false },
];

const [FROM, TO] = [8, 20];
const place = (hour: number) => `${((hour - FROM) / (TO - FROM)) * 100}%`;

export default function ButcherHalalPage() {
  return (
    <ShopProvider theme={theme}>
      <header className={s.header}>
        <a className={s.brand} href="#top">
          Rummana
        </a>
        <nav aria-label="On this page">
          <a href="#packs">Freezer packs</a>
          <a href="#eid">Eid orders</a>
          <a href="#grocery">Grocery</a>
          <a href="#papers">Certificate</a>
          <a href="#hours">Hours</a>
        </nav>
        <BasketButton />
      </header>

      <main>
        <section className={s.hero} aria-labelledby="hero-title">
          <div className={s.heroHead}>
            <h1 id="hero-title">What are you cooking?</h1>
            <p>
              Pick the dish, we cut the meat for it. Halal butcher and grocer at 9 Sorrel Street,
              Brackenhythe. Open every day.
            </p>
          </div>
          <Chooser />
        </section>

        <Sizes />
        <Packs />
        <Eid />
        <Corner />

        <section className={s.papers} id="papers" aria-labelledby="papers-title">
          <div>
            <h2 id="papers-title">Read the certificate yourself</h2>
            <p>
              It hangs by the till. Certifying bodies do not all work to the same rules, so ours are
              written out next to it. Ask, and we show you the delivery papers for what is on the
              counter today.
            </p>
          </div>
          <dl>
            {PAPERS.map(({ name, value, open }) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd data-open={open}>{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className={s.hours} id="hours" aria-labelledby="hours-title">
          <div className={s.week}>
            <h2 id="hours-title">Open every day, with a pause on Friday</h2>
            <ul>
              {WEEK.map(({ day, open }) => (
                <li key={day}>
                  <b>{day}</b>
                  <div className={s.bar}>
                    {open.map(([from, to]) => (
                      <span
                        key={from}
                        style={{ left: place(from), width: `calc(${place(to)} - ${place(from)})` }}
                      >
                        {clock(from)} to {clock(to)}
                      </span>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
            <p>Closed from 13:00 to 14:30 on Fridays for prayer.</p>
          </div>
          <div className={s.reach}>
            <div>
              <h3>Delivery</h3>
              <p>
                Tuesday, Thursday and Saturday from 16:00 to 19:00, up to three miles from the shop.
                Order by noon. {pounds(DELIVERY.fee)}, free from {pounds(DELIVERY.freeFrom)}.
              </p>
            </div>
            <div>
              <h3>Shop</h3>
              <address>
                9 Sorrel Street, Brackenhythe
                <a href="tel:+441632960677">01632 960677</a>
                <a href="mailto:counter@rummana.example">counter@rummana.example</a>
              </address>
            </div>
          </div>
        </section>
      </main>

      <footer className={s.footer}>
        <p>
          Rummana <span lang="ar">رمانة</span>
        </p>
        <p>It means pomegranate.</p>
        <a href="#top">Pick another dish</a>
      </footer>
    </ShopProvider>
  );
}
