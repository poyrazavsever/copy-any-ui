import { Big_Shoulders, Karla } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./barber-price-board.module.css";
import { Board } from "./board";
import { Book, MorningLink } from "./book";
import { MORNING_OFF, MORNINGS } from "./diary";
import { Hours } from "./hours";
import { Pole } from "./pole";
import { pounds } from "./prices";
import { ShopProvider } from "./shop-context";

// Google now ships Big Shoulders Display as Big Shoulders: its optical size axis picks the display cut.
const display = Big_Shoulders({ subsets: ["latin"], axes: ["opsz"] });
const body = Karla({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#052e38",
  "--sec-fg": "#f4f1e8",
  "--sec-muted": "#9dbcc0",
  "--sec-accent": "#d42018",
  "--sec-accent-fg": "#fffaf2",
  "--sec-tile": "#0b414d",
  "--sec-tile-up": "#11505e",
  "--sec-line": "#2b5c67",
  "--sec-ink": "#052e38",
  "--sec-ink-muted": "#3d5d64",
  "--sec-ink-line": "#c3cbc6",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const answers = [
  [
    "No booking?",
    "Come in and sit down. Walk-ins get the first empty chair, usually before eleven.",
  ],
  [
    "How do I pay?",
    "Card, phone or cash, after the cut. The price on the board is the price you pay.",
  ],
  ["Running late?", "We hold the chair for ten minutes. Ring us and we will try to move you."],
  ["Not right?", "Come back within a week and we will put it right. That costs nothing."],
];

export default function BarberPriceBoardPage() {
  return (
    <ShopProvider>
      <div className={s.root} style={theme} id="top">
        <Pole />
        <main>
          <Board />
          <Book />

          <section className={s.mornings} aria-labelledby="mornings-title">
            <h2 id="mornings-title">
              {pounds(MORNING_OFF)} off <span>before noon</span>
            </h2>
            <ul>
              <li>
                <h3>{MORNINGS.tue?.who}</h3>
                <p>
                  Tuesdays from 9:00. The radio is low and nobody is in a hurry.{" "}
                  <MorningLink day="tue">Book a Tuesday</MorningLink>
                </p>
              </li>
              <li>
                <h3>{MORNINGS.wed?.who}</h3>
                <p>
                  Wednesdays from 9:00. Bring your card, any school or college.{" "}
                  <MorningLink day="wed">Book a Wednesday</MorningLink>
                </p>
              </li>
            </ul>
            <p className={s.small}>Off any adult haircut, one per visit.</p>
          </section>

          <section className={s.story} aria-labelledby="story-title">
            <h2 id="story-title">Since 1961</h2>
            <p>
              Alfred Hobley opened with one chair and a board of eleven prices.{" "}
              <span>His daughter Jean added two chairs and left the board alone.</span> Ines swept
              this floor on Saturdays as a girl, and bought the shop in 2014.{" "}
              <span>The prices have changed since then, the number of lines has not.</span>
            </p>
          </section>

          <section className={s.answers} aria-labelledby="answers-title">
            <h2 id="answers-title">Before you sit down</h2>
            <dl>
              {answers.map(([q, a]) => (
                <div key={q}>
                  <dt>{q}</dt>
                  <dd>{a}</dd>
                </div>
              ))}
            </dl>
          </section>
        </main>

        <footer className={s.visit} id="hours">
          <div>
            <h2>Open five days</h2>
            <Hours />
          </div>
          <address>
            <p className={s.place}>
              22 Kiln Steps
              <br />
              Thornsea
            </p>
            <p>
              Halfway up the steps, two minutes from the bus station. For a way in without steps,
              use the door on Kiln Yard.
            </p>
            <p className={s.contact}>
              <a href="tel:+441632960731">01632 960731</a>
              <a href="mailto:chair@hobleys.example">chair@hobleys.example</a>
              <a href="#board">Back to the board</a>
            </p>
          </address>
        </footer>
      </div>
    </ShopProvider>
  );
}
