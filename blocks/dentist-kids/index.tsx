import { Comfortaa, Varela_Round } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./dentist-kids.module.css";
import { ChairSymbol, THINGS } from "./drawings";
import { ROUND, TALL, WIDE } from "./geometry";
import { Hero } from "./hero";
import { Timer } from "./timer";
import { Asks, AsksProvider, Booking } from "./visit";

const display = Comfortaa({ subsets: ["latin"], weight: "700" });
const body = Varela_Round({ subsets: ["latin"], weight: "400" });

const theme = {
  "--page-bg": "#d5f4f8",
  "--page-fg": "#14275a",
  "--page-muted": "#40527f",
  "--page-accent": "#ff8fbe",
  "--page-accent-fg": "#14275a",
  "--page-light": "#ffffff",
  "--page-aqua": "#86dde9",
  "--page-deep": "#1795ad",
  "--page-line": "#c3d7e4",
  "--page-dull": "#b3dbe7",
  "--page-on-dark": "#c5dcf0",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const STEPS: [keyof typeof THINGS, string, string][] = [
  ["door", "You come in", "Say hello. Or wave. Or hide behind a leg, that is fine too."],
  ["chair", "You ride the chair", "It goes up and down. You press the button."],
  ["shades", "You get sunglasses", "Our lamp is as bright as a beach."],
  ["mirror", "We count", "With a mirror as small as a cookie. You count along."],
  ["brush", "We tickle", "A soft brush spins on your teeth. It tastes of what you pick."],
  ["sticker", "You choose a sticker", "One for you. One for whoever came with you."],
];

type Cover = "full" | "part" | "ask";
const PRICES: [string, string, Cover, string][] = [
  ["First visit, with fluoride varnish", "$85", "full", "Often in full"],
  ["Check-up and cleaning", "$140", "full", "Often in full, twice a year"],
  ["Two small X-rays", "$45", "full", "Often in full, with a limit per year"],
  ["Sealant, one molar", "$55", "part", "Often, but some plans only for adult molars"],
  ["Filling, one side of a tooth", "$180", "part", "Usually a share, after the deductible"],
  ["Crown on a baby molar", "$290", "part", "Usually a share, after the deductible"],
  ["Laughing gas", "$65", "ask", "Differs a lot. We ask for you"],
];

/** Seat heights in inches; the drawing keeps the true proportion. */
const CHAIRS: [number, string][] = [
  [10, "Age 2"],
  [12, "Age 5"],
  [14, "Age 7"],
  [16, "Age 11"],
  [18, "Tired adult"],
];

export default function DentistKidsPage() {
  return (
    <AsksProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a href="#top" className={s.brand}>
            Wo<i>b</i>ble Row
          </a>
          <nav aria-label="Main">
            <a href="#first">First visit</a>
            <a href="#timer">Brushing timer</a>
            <a href="#asks">Nervous?</a>
            <a href="#prices">Prices</a>
          </nav>
          <a href="tel:+12075550163" className={s.phone}>
            207-555-0163
          </a>
          <a href="#book" className={s.book}>
            Book
          </a>
        </header>

        <main>
          <Hero wide={WIDE} tall={TALL} />

          <section className={s.first} id="first" aria-labelledby="first-title">
            <div className={s.firstText}>
              <h2 id="first-title">Your first visit is six small steps</h2>
              <p>
                Read it aloud at home. For parents: come by the first birthday, or within six months
                of the first tooth. Allow 30 minutes.
              </p>
            </div>
            <ol className={s.stairs}>
              {STEPS.map(([thing, name, text], i) => (
                <li key={thing} style={{ "--i": i } as CSSProperties}>
                  <svg viewBox="0 0 140 140" aria-hidden="true">
                    {THINGS[thing]}
                  </svg>
                  <div>
                    <h3>
                      <span>{i + 1}</span> {name}
                    </h3>
                    <p>{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className={s.brushing} id="timer" aria-label="Brushing timer">
            <Timer mouth={ROUND} />
          </section>

          <section className={s.nervous} id="asks" aria-labelledby="asks-title">
            <div>
              <h2 id="asks-title">Scared is allowed here</h2>
              <p>
                Some children need more time, less light or a plan they know by heart. Autism,
                sensory needs, a wheelchair, a bad memory of another chair: tell us and we change
                the visit, not the child.
              </p>
              <p>
                If the first try ends at the door, that was the first visit. You pay nothing and we
                try again.
              </p>
            </div>
            <div>
              <Asks />
            </div>
          </section>

          <section className={s.prices} id="prices" aria-labelledby="prices-title">
            <h2 id="prices-title">What it costs, and what plans usually pay</h2>
            <table>
              <thead>
                <tr>
                  <th scope="col">Treatment</th>
                  <th scope="col">Without a plan</th>
                  <th scope="col">Dental plans pay</th>
                </tr>
              </thead>
              <tbody>
                {PRICES.map(([name, price, cover, text]) => (
                  <tr key={name}>
                    <th scope="row">{name}</th>
                    <td>{price}</td>
                    <td>
                      <span>
                        <i data-cover={cover} aria-hidden="true" />
                        {text}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className={s.fine}>
              <p>
                This is what we often see, not a promise. Your own plan decides. Before any
                treatment we ask them and give you the estimate in writing.
              </p>
              <p>
                Medicaid and CHIP include dental care for children. We accept both here. Bring the
                card, we check the details with you.
              </p>
            </div>
          </section>

          <section className={s.waiting} aria-labelledby="waiting-title">
            <ChairSymbol />
            <h2 id="waiting-title">A waiting room that fits</h2>
            <ul>
              {CHAIRS.map(([inches, who]) => (
                <li key={inches} style={{ "--size": inches / 18 } as CSSProperties}>
                  <svg viewBox="0 0 120 160" aria-hidden="true">
                    <use href="#dentist-kids-chair" />
                  </svg>
                  <p>
                    {who}
                    <span>{inches} in</span>
                  </p>
                </li>
              ))}
            </ul>
            <p>
              Five heights of chair, a step at the sink, room for strollers and a quiet corner with
              a door. Most days you wait less than ten minutes.
            </p>
          </section>

          <section className={s.booking} id="book" aria-labelledby="book-title">
            <h2 id="book-title">Come after school</h2>
            <Booking />
            <div className={s.facts}>
              <dl>
                <div>
                  <dt>Monday to Friday</dt>
                  <dd>8:30 to 6:30</dd>
                </div>
                <div>
                  <dt>Saturday</dt>
                  <dd>9:00 to 1:00</dd>
                </div>
                <div>
                  <dt>Sunday</dt>
                  <dd>Closed</dd>
                </div>
              </dl>
              <address>
                14 Thimble Street, Pepperwell
                <br />
                Ground floor, parking behind the house
                <br />
                <a href="tel:+12075550163">207-555-0163</a>
                <br />
                <a href="mailto:hello@wobblerow.example">hello@wobblerow.example</a>
              </address>
              <div>
                <h3>A knock, a fall, a bad toothache?</h3>
                <p>
                  Call us and we find a time the same day. Do not push a knocked-out milk tooth back
                  in. If the face is swelling, or breathing or swallowing is hard, go to the
                  emergency room.
                </p>
              </div>
            </div>
          </section>
        </main>

        <footer className={s.footer}>
          <p>Wobble Row Children’s Dentistry</p>
          <p>
            Tooth ages are the common ranges. A few months earlier or later is normal; ask us if you
            wonder.
          </p>
          <a href="#top">Back to the teeth</a>
        </footer>
      </div>
    </AsksProvider>
  );
}
