import { Manrope, Syne } from "next/font/google";
import type { CSSProperties } from "react";
import { Booking } from "./booking";
import { SMALL, widthOf } from "./frames";
import { Front } from "./glasses";
import { Hero } from "./hero";
import { Lenses } from "./lenses";
import { OneOrTwo } from "./one-or-two";
import s from "./optician-frames.module.css";
import { Slip } from "./slip";
import { ShopProvider } from "./state";

const display = Syne({ subsets: ["latin"], weight: ["700", "800"] });
const body = Manrope({ subsets: ["latin"], weight: ["400", "500", "700"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#1b1746",
  "--sec-muted": "#55527a",
  "--sec-accent": "#2a1fe0",
  "--sec-accent-fg": "#ffffff",
  "--sec-pink": "#ffcbdb",
  "--sec-pink-deep": "#f7a9c2",
  "--sec-line": "#d5d4e6",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const REPAIRS = [
  { minutes: 5, job: "Lost screw", text: "Any frame, from any shop.", price: "Free" },
  { minutes: 5, job: "New nose pads", text: "Silicone, both sides.", price: "£6" },
  {
    minutes: 10,
    job: "Bent or lopsided",
    text: "Straightened and set to your ears.",
    price: "Free",
  },
  {
    minutes: 20,
    job: "Broken hinge",
    text: "If the frame can take it. We look first.",
    price: "£18",
  },
];

export default function OpticianFramesPage() {
  return (
    <ShopProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Pinder
          </a>
          <nav aria-label="Main">
            <a href="#lenses">Lenses</a>
            <a href="#repairs">Repairs</a>
            <a href="#children">Children</a>
          </nav>
          <a className={s.button} href="#book">
            Book an eye test
          </a>
        </header>

        <main>
          <Hero />
          <OneOrTwo />
          <Lenses />
          <Slip />
          <Booking />

          <section className={s.repairs} id="repairs" aria-labelledby="repairs-title">
            <h2 id="repairs-title">Sit down, we will fix it</h2>
            <ul>
              {REPAIRS.map((r) => (
                <li key={r.job}>
                  <p className={s.minutes}>
                    {r.minutes}
                    <span> min</span>
                  </p>
                  <div>
                    <h3>{r.job}</h3>
                    <p>{r.text}</p>
                  </div>
                  <p className={s.repairPrice}>{r.price}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className={s.kids} id="children" aria-labelledby="kids-title">
            <h2 id="kids-title">One to wear. One for when that one is under the sofa.</h2>
            <figure>
              <svg viewBox="-62 -26 124 52" role="img" aria-label="A child's frame in ultramarine">
                <Front frame={SMALL} fill="#2a1fe0" dark="#1a119c" />
              </svg>
              <figcaption>
                First pair <b>£69</b>
              </figcaption>
            </figure>
            <figure>
              <svg viewBox="-62 -26 124 52" role="img" aria-label="The same child's frame in rose">
                <Front frame={SMALL} fill="#ee5c8c" dark="#b93664" />
              </svg>
              <figcaption>
                Second pair <b>£19</b>
              </figcaption>
            </figure>
            <p>
              For under 16s, with the same lenses in both. The small frames are {widthOf(SMALL)} mm
              wide. Sight tests for under 16s are free on the NHS.
            </p>
          </section>
        </main>

        <footer className={s.footer}>
          <address>
            31 Lantern Street
            <br />
            Thrushcombe
          </address>
          <dl>
            <div>
              <dt>Tuesday to Friday</dt>
              <dd>9:00 to 17:30</dd>
            </div>
            <div>
              <dt>Saturday</dt>
              <dd>9:00 to 16:00</dd>
            </div>
            <div>
              <dt>Sunday and Monday</dt>
              <dd>Closed</dd>
            </div>
          </dl>
          <p>
            <a href="tel:+441632960462">01632 960462</a>
            <a href="mailto:hello@pinder.example">hello@pinder.example</a>
          </p>
        </footer>
      </div>
    </ShopProvider>
  );
}
