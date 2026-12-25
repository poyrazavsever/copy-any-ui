import { Sofia_Sans, Sofia_Sans_Extra_Condensed } from "next/font/google";
import s from "./about-plan.module.css";
import { Board } from "./board";
import { Bridge } from "./bridge";

const tall = Sofia_Sans_Extra_Condensed({ subsets: ["latin"], variable: "--font-tall" });
const sans = Sofia_Sans({ subsets: ["latin"], variable: "--font-plan" });

const people = [
  ["Hanne Prior", "Arches, and the last word on rivets"],
  ["Olu Farrant", "Timber decks, contracts, the kettle"],
  ["Mira Teague", "Foundations and wet ground"],
  ["Joss Ambler", "Steel drawings, welding visits"],
  ["Petra Lund", "Checks everybody's sums"],
  ["Sam Okoro", "Surveys, usually from a kayak"],
  ["Wren Castell", "Third year student, Thursdays and Fridays"],
];

const word = (text: string, from: number) =>
  [...text].map((c, i) => (
    // biome-ignore lint/suspicious/noArrayIndexKey: letters of a fixed word
    <i key={i} style={{ "--i": from + i } as React.CSSProperties}>
      {c}
    </i>
  ));

export default function AboutPlanPage() {
  return (
    <main className={`${s.root} ${tall.variable} ${sans.variable}`}>
      <div className={s.sheet}>
        <header className={s.head}>
          <a className={s.brand} href="#top">
            <svg viewBox="0 0 34 20" aria-hidden="true">
              <path d="M1 17h32M3 17C9 1 25 1 31 17M10 17V8.6M17 17V5M24 17V8.6" />
            </svg>
            Prior Farrant
          </a>
          <nav aria-label="Main">
            <a href="#facts">Facts</a>
            <a href="#load">Load test</a>
            <a href="#people">People</a>
          </nav>
        </header>

        <section className={s.hero} id="top">
          <h1 aria-label="Short spans">
            <span aria-hidden="true">{word("SHORT", 0)}</span>
            <span aria-hidden="true">{word("SPANS", 5)}</span>
          </h1>
          <div className={s.words}>
            <p>
              We are a small office of bridge engineers in a harbour town. We design crossings for
              people, bicycles and the odd herd of cows, and none of them is longer than 58 metres.
            </p>
            <p>
              Big bridges have big offices. A short one still has to stand for a hundred years, so
              it gets the same care here, from the same few people, until the last bolt is tight.
            </p>
            <a className={s.write} href="mailto:desk@priorfarrant.example">
              Tell us what you want to cross
            </a>
          </div>
        </section>

        <Board />
        <Bridge />

        <section className={s.people} id="people">
          <h2>
            Seven people, <span>one long table</span>
          </h2>
          <ul>
            {people.map(([name, work]) => (
              <li key={name}>
                <strong>{name}</strong>
                <span>{work}</span>
              </li>
            ))}
          </ul>
        </section>

        <footer className={s.foot}>
          <p>Come and look at the models. The door is open on Fridays from two.</p>
          <address>
            Room 4, Old Chandlery
            <br />
            Quay Street, Marrow Haven
          </address>
          <a href="mailto:desk@priorfarrant.example">desk@priorfarrant.example</a>
        </footer>
      </div>
    </main>
  );
}
