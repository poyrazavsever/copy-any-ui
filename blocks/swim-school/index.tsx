import { Phone } from "lucide-react";
import { Livvic } from "next/font/google";
import type { CSSProperties } from "react";
import { Booking } from "./booking";
import { Finder, Lane } from "./hero";
import { AskMe, Cap, Evening, Weeks } from "./parts";
import { MAIL, PHONE, PHONE_LINK, PRICES, pounds } from "./school";
import { SchoolProvider } from "./state";
import s from "./swim-school.module.css";
import { Timetable } from "./timetable";
import { Water } from "./water";

const livvic = Livvic({ subsets: ["latin"], weight: ["400", "500", "600", "700", "900"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#0b2550",
  "--sec-muted": "#41587d",
  "--sec-accent": "#ff7426",
  "--sec-accent-fg": "#0b2550",
  "--sec-aqua": "#35c4d6",
  "--sec-pale": "#dff6f8",
  "--sec-navy": "#0b2550",
  "--sec-on-navy": "#ffffff",
  "--sec-soft-on-navy": "#b5dfe9",
  "--sec-line": "#a8d9e1",
  "--sec-field": "#6f86a8",
  "--font-display": livvic.style.fontFamily,
  "--font-body": livvic.style.fontFamily,
} as CSSProperties;

const TEAM = [
  {
    name: "Torunn Aune",
    does: "Runs the school and teaches level 1. Will blow bubbles with you until it is funny.",
  },
  {
    name: "Faisal Mirza",
    does: "Floats and glides. Learned to swim at 31, so he knows what the first lesson feels like.",
  },
  {
    name: "Nerys Pugh",
    does: "Kick and front crawl. Counts your strokes out loud and remembers last week's number.",
  },
  {
    name: "Lindiwe Sithole",
    does: "Deep water and the adult evenings. Calm voice, long pole, never in a hurry.",
  },
];

const ROPE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

/** The pool hall from above, with the three places to sit. */
function Plan() {
  const seats = (x: number, y: number, count: number, down = false) =>
    Array.from({ length: count }, (_, i) => i * 26).map((step) => (
      <rect
        key={step}
        x={down ? x : x + step}
        y={down ? y + step : y}
        width="18"
        height="18"
        rx="5"
        fill="#ff7426"
      />
    ));
  const mark = (letter: string, x: number, y: number) => (
    <g transform={`translate(${x} ${y})`}>
      <circle r="20" fill="#0b2550" />
      <text y="7.5" textAnchor="middle" className={s.planLetter}>
        {letter}
      </text>
    </g>
  );
  return (
    <svg
      className={s.plan}
      viewBox="0 0 800 480"
      role="img"
      aria-label="Plan of the pool hall: bench beside the teaching pool, café behind glass on the left, gallery above the main pool"
    >
      <rect x="4" y="4" width="792" height="472" fill="#fff" stroke="#0b2550" strokeWidth="8" />
      <path d="M150 8V472" stroke="#0b2550" strokeWidth="4" strokeDasharray="22 8" />
      <rect x="200" y="150" width="180" height="250" fill="#8fe0ea" />
      <rect x="440" y="110" width="310" height="320" fill="#35c4d6" />
      <path
        d="M517 110V430M595 110V430M672 110V430"
        stroke="#fff"
        strokeWidth="4"
        strokeDasharray="10 8"
      />
      {seats(100, 110, 11, true)}
      {seats(212, 106, 6)}
      {seats(440, 28, 12)}
      {seats(440, 54, 12)}
      {mark("A", 290, 74)}
      {mark("B", 52, 250)}
      {mark("C", 402, 50)}
    </svg>
  );
}

export default function SwimSchoolPage() {
  return (
    <SchoolProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top">
            <svg viewBox="0 0 40 34" aria-hidden="true">
              <path d="M5 21A15 15 0 0 1 35 21Z" fill="#ff7426" />
              <path
                d="M2 28q4.500 -5 9 0t9 0t9 0t9 0"
                fill="none"
                stroke="#35c4d6"
                strokeWidth="5"
                strokeLinecap="round"
              />
            </svg>
            Bubbles First
          </a>
          <nav aria-label="Page">
            <a href="#timetable">Timetable</a>
            <a href="#water">The water</a>
            <a href="#adults">Adults</a>
            <a href="#prices">Prices</a>
          </nav>
          <a className={s.call} href={PHONE_LINK}>
            <Phone size={18} aria-hidden="true" />
            <span>{PHONE}</span>
          </a>
          <a className={s.jump} href="#find">
            Find a group
          </a>
        </header>

        <main>
          <div className={s.hero}>
            <div className={s.intro}>
              <h1>
                Bubbles <i>f</i>irst. <span>Front crawl later.</span>
              </h1>
              <p>
                Swimming lessons for children and adults in Hethermoor. Four questions find the
                right group, by what you can do and not by age.
              </p>
            </div>
            <Finder />
            <Lane />
          </div>

          <Timetable />
          <Water />

          <section className={s.bring} aria-labelledby="bring-title">
            <Cap />
            <div>
              <h2 id="bring-title">The cap is on us</h2>
              <p className={s.lead}>
                Everybody gets an orange cap with their level on it. New level, new cap.
              </p>
              <dl>
                <div>
                  <dt>Bring</dt>
                  <dd>A costume that stays put, a towel, and a pound for the locker.</dd>
                </div>
                <div>
                  <dt>Borrow</dt>
                  <dd>Goggles, float boards and noodles. They live in the blue crate.</dd>
                </div>
                <div>
                  <dt>Leave at home</dt>
                  <dd>Armbands, jewellery, and a big meal just before the lesson.</dd>
                </div>
              </dl>
            </div>
          </section>

          <section className={s.watch} aria-labelledby="watch-title">
            <h2 id="watch-title">Where parents sit</h2>
            <Plan />
            <ol>
              <li>
                <b aria-hidden="true">A</b>
                <div>
                  <h3>The bench</h3>
                  <p>
                    An arm's length from the teaching pool. For level 1 parents, all term if it
                    helps.
                  </p>
                </div>
              </li>
              <li>
                <b aria-hidden="true">B</b>
                <div>
                  <h3>The café</h3>
                  <p>Behind glass, warm and dry. They see you wave, you cannot shout advice.</p>
                </div>
              </li>
              <li>
                <b aria-hidden="true">C</b>
                <div>
                  <h3>The gallery</h3>
                  <p>Upstairs, above the main pool. Best for levels 4 to 6. There is a lift.</p>
                </div>
              </li>
            </ol>
            <p className={s.note}>
              No photos or films in the hall, please. There are other people's children in the
              water.
            </p>
          </section>

          <section className={s.adults} id="adults" aria-labelledby="adults-title">
            <Evening>
              <h2 id="adults-title">Never learned? You will not be the only one.</h2>
              <div className={s.adultsText}>
                <p>
                  Adult beginners start in the warm pool, where everybody can stand. Eight people at
                  most, 45 minutes, and nobody has to get their face wet in the first lesson.
                </p>
                <div>
                  <p>
                    <b>Tuesday and Thursday at 19:00,</b> with the gallery closed.
                    <br />
                    <b>Saturday at 12:00,</b> after the children.
                  </p>
                  <AskMe />
                </div>
              </div>
            </Evening>
          </section>

          <section className={s.holiday} id="weeks" aria-labelledby="weeks-title">
            <div>
              <h2 id="weeks-title">Five mornings in a row</h2>
              <p>
                In the holidays we teach the same small group every morning for a week. Good for a
                skill that is nearly there.
              </p>
            </div>
            <Weeks />
          </section>

          <section className={s.prices} id="prices" aria-labelledby="prices-title">
            <h2 id="prices-title">Ten lessons</h2>
            <table>
              <thead>
                <tr>
                  <th scope="col">Kind of lesson</th>
                  <th scope="col">One lesson</th>
                  <th scope="col">All ten</th>
                </tr>
              </thead>
              <tbody>
                {PRICES.map((p) => (
                  <tr key={p.id}>
                    <th scope="row">
                      {p.name}
                      <span>{p.detail}</span>
                    </th>
                    <td>{pounds(p.ten / 10)}</td>
                    <td>{pounds(p.ten)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className={s.missed}>
              <h3>Missed one?</h3>
              <div className={s.rope} aria-hidden="true">
                {ROPE.map((n) => (
                  <span key={n} data-spare={n === 4 || n === 8}>
                    {n}
                  </span>
                ))}
              </div>
              <p>
                Tell us by 9:00 on the day and swim with another group of your level instead. You
                can do that <b>twice in every ten lessons</b>, up to the end of the next term.
              </p>
              <p>If we have to cancel, you choose: an extra lesson or the money for it back.</p>
            </div>
          </section>

          <section className={s.team} aria-labelledby="team-title">
            <h2 id="team-title">In the water with you</h2>
            <ul>
              {TEAM.map((person) => (
                <li key={person.name}>
                  <h3>{person.name}</h3>
                  <p>{person.does}</p>
                </li>
              ))}
            </ul>
            <p className={s.note}>
              All four are qualified swimming teachers with a pool rescue award and an enhanced DBS
              check. A lifeguard is on duty at every lesson.
            </p>
          </section>

          <section className={s.book} id="book" aria-labelledby="book-title">
            <div>
              <h2 id="book-title">Take a place</h2>
              <address>
                Aldwater Baths
                <br />
                14 Penstock Street, Hethermoor
              </address>
              <p>
                <a href={PHONE_LINK}>{PHONE}</a>
                <a href={`mailto:${MAIL}`}>{MAIL}</a>
              </p>
              <p>
                Desk open Monday to Thursday 15:30 to 20:30, Saturday 8:30 to 13:00. Step-free from
                the street, with a hoist into both pools.
              </p>
            </div>
            <Booking />
          </section>
        </main>

        <footer className={s.footer}>
          <span>Bubbles First, swimming school</span>
          <a href="#top">Back to the shallow end</a>
        </footer>
      </div>
    </SchoolProvider>
  );
}
