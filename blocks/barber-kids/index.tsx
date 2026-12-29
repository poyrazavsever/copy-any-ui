import { Mochiy_Pop_One, Nunito } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./barber-kids.module.css";
import { Booking } from "./booking";
import { Diploma } from "./diploma";
import { Defs, Envelope } from "./drawings";
import { Hero } from "./hero";
import { FIRST, PRICE, SIBLING } from "./menu";
import { QuietLink } from "./quiet-link";
import { ShopProvider } from "./shop";

const display = Mochiy_Pop_One({ subsets: ["latin"], weight: "400" });
const body = Nunito({ subsets: ["latin"], weight: ["500", "600", "800"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#1b2559",
  "--sec-muted": "#4d5783",
  "--sec-accent": "#d4351d",
  "--sec-accent-fg": "#ffffff",
  "--sec-sun": "#ffc933",
  "--sec-sky": "#a9defa",
  "--sec-line": "#cdd4e6",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

/** Twenty minutes, one tooth of the comb for each. */
const MINUTES: [string, number, string][] = [
  ["Climb in", 2, "sky"],
  ["Cape and comb", 3, "sun"],
  ["The cut", 11, "accent"],
  ["Mirror", 2, "sun"],
  ["Diploma", 2, "sky"],
];

const PRICES: [string, string, number][] = [
  ["Any cut on this page", "Ages 1 to 12, dry or damp", PRICE],
  ["Each brother or sister", "In the next chair, at the same time", SIBLING],
  ["First haircut ever", "With the lock in an envelope", PRICE + FIRST],
  ["Just the fringe", "Five minutes, no booking", 6],
];

const SAYINGS: [string, string][] = [
  ["It won’t hurt.", "You’ll feel a comb and hear a snip."],
  ["Sit still!", "Can you hide both hands under the cape?"],
  ["Don’t be silly.", "Say stop, and the scissors stop."],
  ["Nearly done.", "Five more snips. Count them with me."],
];

export default function BarberKidsPage() {
  return (
    <ShopProvider>
      <div className={s.root} style={theme} id="top">
        <Defs />
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Cowlick
          </a>
          <nav aria-label="Main">
            <a href="#prices">Prices</a>
            <a href="#quiet">Quiet hour</a>
            <a href="#first">First haircut</a>
            <a href="#diploma">Diploma</a>
          </nav>
          <a className={s.phone} href="tel:+441632960508">
            01632 960508
          </a>
          <a className={s.headBook} href="#book">
            Book
          </a>
        </header>

        <main>
          <Hero />

          <section className={s.twenty} id="prices" aria-labelledby="prices-title">
            <h2 id="prices-title">Twenty minutes, start to diploma</h2>
            <ol className={s.comb}>
              {MINUTES.map(([name, minutes, colour]) => (
                <li key={name} data-colour={colour} style={{ "--n": minutes } as CSSProperties}>
                  <p>
                    <b>{name}</b> <span>{minutes} min</span>
                  </p>
                  <i aria-hidden="true" />
                </li>
              ))}
            </ol>
            <div className={s.priceRow}>
              <p>
                One child, one chair, one barber from beginning to end. If yours needs a break, we
                stop and look out of the window for a bit. It costs nothing extra.
              </p>
              <dl className={s.prices}>
                {PRICES.map(([name, note, price]) => (
                  <div key={name}>
                    <dt>
                      {name}
                      <span>{note}</span>
                    </dt>
                    <dd>£{price}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          <div className={s.split}>
            <section className={s.quiet} id="quiet" aria-labelledby="quiet-title">
              <h2 id="quiet-title">
                <span>Shh.</span> Quiet hour
              </h2>
              <p>
                Wednesday and Sunday, 9:00 to 10:00. For ears that hear everything, and for anybody
                who would rather not chat.
              </p>
              <ul>
                <li>No music</li>
                <li>No hair dryers</li>
                <li>Scissors only, no clippers</li>
                <li>Picture cards instead of questions</li>
              </ul>
              <QuietLink />
            </section>
            <section className={s.firstCut} id="first" aria-labelledby="first-title">
              <Envelope />
              <h2 id="first-title">The first one, kept</h2>
              <p>
                We save the first lock, tie it with red thread and write the date on the envelope.
                Sit in the chair together if that is easier. Laps are welcome.
              </p>
            </section>
          </div>

          <section className={s.prepare} aria-labelledby="prepare-title">
            <div>
              <h2 id="prepare-title">What to say on the way here</h2>
              <p>
                Come fed, with brushed hair and no hood. A favourite toy gets a cape of its own.
              </p>
            </div>
            <table>
              <thead>
                <tr>
                  <th scope="col">Instead of</th>
                  <th scope="col">Try</th>
                </tr>
              </thead>
              <tbody>
                {SAYINGS.map(([not, but]) => (
                  <tr key={not}>
                    <td>{not}</td>
                    <td>{but}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className={s.book} id="book" aria-labelledby="book-title">
            <h2 id="book-title">Save a chair, or all three</h2>
            <Booking />
          </section>

          <section className={s.lice} aria-labelledby="lice-title">
            <h2 id="lice-title">And if we find a louse?</h2>
            <div>
              <p className={s.lead}>
                We tell you quietly, never across the room. It happens in clean hair and in dirty
                hair, and it is nobody’s fault.
              </p>
              <p>
                We pause the cut, charge nothing and find you a new time once the hair has been
                treated. A pharmacist can tell you which treatment suits your child’s age.
              </p>
              <p>
                Lice crawl from head to head. They cannot jump or fly. Combs, capes and chairs are
                cleaned after every child, lice or not.
              </p>
            </div>
          </section>

          <Diploma />
        </main>

        <footer className={s.footer}>
          <p className={s.brand}>Cowlick</p>
          <address>
            5 Pipit Street, Dunmallow
            <br />
            Step-free door, room for buggies
          </address>
          <p>
            Tuesday to Sunday, 9:00 to 17:30
            <br />
            Closed on Monday
          </p>
          <p>
            <a href="tel:+441632960508">01632 960508</a>
            <br />
            <a href="mailto:hello@cowlick.example">hello@cowlick.example</a>
          </p>
        </footer>
      </div>
    </ShopProvider>
  );
}
