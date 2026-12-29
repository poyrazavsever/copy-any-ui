import { Gantari } from "next/font/google";
import { type CSSProperties, Fragment } from "react";
import { Company } from "./company";
import { LANGUAGES, TERMS, TOPICS } from "./data";
import { Finder } from "./finder";
import { FreeClass } from "./free-class";
import s from "./language-school.module.css";
import { Hero } from "./lesson";
import { Comma } from "./marks";
import { SchoolProvider } from "./school";

const gantari = Gantari({ subsets: ["latin", "latin-ext"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#0b1440",
  "--sec-muted": "#4a5380",
  "--sec-accent": "#1239f2",
  "--sec-accent-fg": "#ffffff",
  "--sec-accent-deep": "#0c2ac0",
  "--sec-soft": "#d9dfff",
  "--sec-pale": "#eceffe",
  "--sec-line": "#c3caee",
  "--sec-hot": "#ff4d1f",
  "--font-display": gantari.style.fontFamily,
  "--font-body": gantari.style.fontFamily,
} as CSSProperties;

const WEEKS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export default function LanguageSchoolPage() {
  return (
    <SchoolProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top" aria-label="Aloud, back to the top">
            Aloud
          </a>
          <nav aria-label="Main">
            <a href="#courses">Courses</a>
            <a href="#teachers">Teachers</a>
            <a href="#terms">Term dates</a>
            <a href="#companies">Companies</a>
          </nav>
          <a className={s.headFree} href="#free">
            Free class
          </a>
        </header>

        <main>
          <Hero />
          <Finder />

          <section className={s.teachers} id="teachers" aria-labelledby="teachers-title">
            <h2 id="teachers-title">Six teachers, and the letter each of them will not let go</h2>
            <ul>
              {LANGUAGES.map((l) => (
                <li key={l.id}>
                  <span className={s.letter} aria-hidden="true">
                    {l.letter}
                  </span>
                  <div>
                    <h3>{l.teacher}</h3>
                    <p>
                      {l.name}, from {l.from}
                    </p>
                    <p>{l.nag}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className={s.terms} id="terms" aria-labelledby="terms-title">
            <div className={s.termsHead}>
              <h2 id="terms-title">A term is one long sentence</h2>
              <p>
                Ten weeks of classes in 2027. The comma is a week off, the full stop is a party.
              </p>
            </div>
            <ol className={s.calendar}>
              {TERMS.map((t) => (
                <li key={t.name}>
                  <h3>{t.name}</h3>
                  <p className={s.dates}>
                    <span>{t.from}</span>
                    <span>{t.to}</span>
                  </p>
                  <div className={s.strip} aria-hidden="true">
                    {WEEKS.map((w) => (
                      <Fragment key={w}>
                        <i>{w}</i>
                        {t.commas.includes(w) && <Comma className={s.pause} />}
                      </Fragment>
                    ))}
                    <b />
                  </div>
                  <p className={s.off}>{t.off}</p>
                </li>
              ))}
            </ol>
            <div className={s.exams}>
              <h3>Exam dates</h3>
              <p>
                The exam centres set these, not us. We post them here as soon as they are confirmed
                and help you with the form.
              </p>
              <dl>
                <div>
                  <dt>Early summer, A2 to B2</dt>
                  <dd>Date to come</dd>
                </div>
                <div>
                  <dt>Late autumn, A2 to B2</dt>
                  <dd>Date to come</dd>
                </div>
              </dl>
            </div>
          </section>

          <section className={s.thursday} id="thursday" aria-labelledby="thursday-title">
            <p className={s.clock} aria-hidden="true">
              19
              <span>
                <i />
                <i />
              </span>
              45
            </p>
            <div className={s.table}>
              <div>
                <h2 id="thursday-title">Thursdays at 19:45, one long table</h2>
                <p>
                  Six languages, a pot of tea and one question for the evening. Sit at the end that
                  speaks yours and stay until 21:15. Mistakes are welcome, English is not.
                </p>
                <p>
                  <b>Free for students, £4 for guests.</b> No need to book.
                </p>
              </div>
              <ul>
                {TOPICS.map((t) => (
                  <li key={t.date}>
                    <span>{t.date}</span>
                    <b>{t.topic}</b>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <Company />
          <FreeClass />
        </main>

        <footer className={s.footer}>
          <p className={s.brand}>Aloud</p>
          <address>
            The Old Telephone Exchange
            <br />6 Switchboard Yard, Addlestow
          </address>
          <p>
            Office open Monday to Thursday, 17:00 to 21:30
            <br />
            Second floor, there is a lift
          </p>
          <p>
            <a href="tel:+441632960447">01632 960447</a>
            <br />
            <a href="mailto:hello@aloud.example">hello@aloud.example</a>
          </p>
        </footer>
      </div>
    </SchoolProvider>
  );
}
