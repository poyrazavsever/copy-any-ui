import { Phone } from "lucide-react";
import { Bricolage_Grotesque, Kalam } from "next/font/google";
import type { CSSProperties } from "react";
import { Hero } from "./hero";
import { Prices } from "./prices";
import { PupilProvider } from "./pupil-context";
import { Slots } from "./slots";
import s from "./tutor-maths.module.css";
import { Years } from "./years";

const face = Bricolage_Grotesque({ subsets: ["latin"] });
const hand = Kalam({ subsets: ["latin"], weight: "400" });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#2a1560",
  "--sec-muted": "#5f5486",
  "--sec-accent": "#4a1fb8",
  "--sec-accent-fg": "#ffffff",
  "--sec-green": "#c2f73f",
  "--sec-squares": "#d5e4fa",
  "--sec-line": "#d9d3ea",
  "--sec-soft-on-dark": "#d6c9fa",
  "--font-display": face.style.fontFamily,
  "--font-body": face.style.fontFamily,
  "--font-hand": hand.style.fontFamily,
} as CSSProperties;

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
/** February 2027 starts on a Monday and has exactly four weeks. */
const WEEKS = [1, 8, 15, 22].map((first) => DAYS.map((name, i) => ({ name, date: first + i })));

function dayKind(name: string, date: number) {
  if (name === "Tuesday") return { kind: "lesson", note: "17:00" };
  if (name === "Friday") return { kind: "page", note: "page" };
  if (date === 28) return { kind: "letter", note: "letter" };
  return { kind: undefined, note: "" };
}

const ANSWERS = [
  {
    q: "Will the grade go up?",
    a: "Often, but I cannot promise it. What I can promise is that you will know what your child understands, and what not yet.",
  },
  {
    q: "How long does it take?",
    a: "Give it six lessons. If nothing has changed by then, I will say so first.",
  },
  {
    q: "Do you help with homework?",
    a: "I help your child to start it. I do not finish it for them.",
  },
  {
    q: "Should I sit in?",
    a: "Come to the first lesson. After that most pupils make braver mistakes without an audience. An open door is always fine.",
  },
  {
    q: "Are you checked?",
    a: "Yes, I have an enhanced DBS certificate. Ask to see it before the first lesson. You should ask every tutor.",
  },
  {
    q: "What if we have to cancel?",
    a: "Tell me the day before and it costs nothing. On the day itself, the lesson counts.",
  },
];

export default function TutorMathsPage() {
  return (
    <PupilProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Tamsin Okoro
          </a>
          <nav aria-label="Main">
            <a href="#years">By year</a>
            <a href="#month">A month</a>
            <a href="#prices">Prices</a>
            <a href="#answers">For parents</a>
          </nav>
          <a className={s.phone} href="tel:+441632960358" aria-label="Call 01632 960358">
            <Phone aria-hidden="true" size={20} />
            <span>01632 960358</span>
          </a>
          <a className={s.headButton} href="#slots">
            Free hours
          </a>
        </header>

        <main>
          <Hero />
          <Years />

          <section className={s.month} id="month" aria-labelledby="month-title">
            <h2 id="month-title">A month, four Tuesdays</h2>
            <table className={s.calendar}>
              <caption>February, for a pupil who comes on Tuesdays at 17:00</caption>
              <thead>
                <tr>
                  {DAYS.map((name) => (
                    <th key={name} scope="col">
                      <abbr title={name}>{name.slice(0, 3)}</abbr>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {WEEKS.map((week) => (
                  <tr key={week[0].date}>
                    {week.map(({ name, date }) => {
                      const { kind, note } = dayKind(name, date);
                      return (
                        <td key={date} data-kind={kind}>
                          {date}
                          {note && <small>{note}</small>}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
            <ol className={s.rhythm}>
              <li>
                <h3>Tuesday, the lesson</h3>
                <p>
                  One hour. We begin with whatever went wrong at school this week, and your child
                  holds the pen.
                </p>
              </li>
              <li>
                <h3>Friday, one page</h3>
                <p>
                  Twenty minutes of practice. Send me a photo, and I mark the steps as well as the
                  answers.
                </p>
              </li>
              <li>
                <h3>Last Sunday, a letter to you</h3>
                <p>Half a page: what has clicked, what has not, and what we do next month.</p>
              </li>
            </ol>
          </section>

          <Prices />
          <Slots />

          <section className={s.answers} id="answers" aria-labelledby="answers-title">
            <h2 id="answers-title">Parents ask, I answer</h2>
            <dl>
              {ANSWERS.map(({ q, a }) => (
                <div key={q}>
                  <dt>{q}</dt>
                  <dd>{a}</dd>
                </div>
              ))}
            </dl>
          </section>
        </main>

        <footer className={s.footer}>
          <p className={s.about}>
            I am Tamsin. I taught maths in a secondary school for eleven years, thirty at a time.
            Now I do it one at a time.
          </p>
          <div>
            <p>
              <a href="tel:+441632960358">01632 960358</a>
              <a href="mailto:tamsin@showyourworking.example">tamsin@showyourworking.example</a>
            </p>
            <p>
              Home lessons in Upper Fenby and up to five miles around.
              <br />
              Everywhere else online.
            </p>
          </div>
        </footer>
      </div>
    </PupilProvider>
  );
}
