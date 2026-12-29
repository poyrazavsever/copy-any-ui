import { Overpass } from "next/font/google";
import type { CSSProperties } from "react";
import { CarSymbol } from "./car";
import { ChoiceProvider } from "./context";
import { Crew } from "./crew";
import s from "./driving-school.module.css";
import { Plan } from "./plan";
import { Quiz } from "./quiz";
import { Bend, Route, Stop } from "./road";
import { EMAIL, euro, PHONE, PRICE } from "./school";
import { SignUp } from "./sign-up";

const overpass = Overpass({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#1f262d",
  "--sec-muted": "#55606b",
  "--sec-line": "#cdd3d9",
  "--sec-soft": "#eef1f4",
  "--sec-accent": "#0a55b5",
  "--sec-accent-fg": "#ffffff",
  "--sec-signal": "#ffc60a",
  "--sec-signal-fg": "#1f262d",
  "--sec-road": "#4b545e",
  "--sec-paint": "#ffffff",
  "--sec-night": "#12181f",
  "--font-display": overpass.style.fontFamily,
  "--font-body": overpass.style.fontFamily,
} as CSSProperties;

const FIRST_HOUR = [
  ["0", "We pick you up", "At your door, at school or at work."],
  ["10", "Seat, mirrors, belt", "In that order, every time from now on."],
  ["20", "The biting point", "In the empty car park behind the swimming pool."],
  ["35", "Second gear, gently", "Three quiet streets, no hills, no buses."],
  ["55", "Home again", "What went well, what comes next, and a date."],
];

const TEST_DAYS = [
  ["2027-02-17", "Wednesday 17 February", "3 places"],
  ["2027-03-17", "Wednesday 17 March", "5 places"],
  ["2027-04-14", "Wednesday 14 April", "6 places"],
  ["2027-05-12", "Wednesday 12 May", "6 places"],
];

const HABITS = [
  ["Book when it feels boring.", "If your last lessons were dull, you are ready."],
  ["Move your head at the mirrors.", "The examiner can only mark what they can see."],
  ["Drive the test area, not the test route.", "Routes change. Junctions do not."],
  [
    "Made a mistake? Leave it behind you.",
    "Tell yourself about it tonight. The next junction needs you now.",
  ],
  ["Sleep, eat, arrive early.", "We do a calm warm-up lap together before you start."],
];

export default function DrivingSchoolPage() {
  return (
    <ChoiceProvider>
      <div className={s.root} style={theme} id="top">
        <CarSymbol />
        <div className={s.page}>
          <header className={s.header}>
            <div>
              <a className={s.brand} href="#top">
                Bremmel <span>Driving School</span>
              </a>
              <nav aria-label="Main">
                <a href="#plan">Prices</a>
                <a href="#theory">Theory</a>
                <a href="#instructors">Instructors</a>
                <a href="#test">Test dates</a>
              </nav>
              <a className={s.button} href="#sign-up">
                Book a lesson
              </a>
            </div>
          </header>

          <main>
            <Route>
              <Stop side="right" className={s.heroTop}>
                <h1>
                  Second gear, <br />
                  gently.
                </h1>
              </Stop>
              <Bend from="right" />
              <Stop side="left" className={s.heroInfo}>
                <p className={s.lead}>
                  Driving lessons in Varnholt, from the first stall to the licence. Patient people,
                  clear prices, one road.
                </p>
                <dl className={s.facts}>
                  <div>
                    <dt>One lesson, 60 minutes</dt>
                    <dd>{euro(PRICE.lesson)}</dd>
                  </div>
                  <div>
                    <dt>Next theory course</dt>
                    <dd>12 January</dd>
                  </div>
                  <div>
                    <dt>Call us, Monday to Saturday</dt>
                    <dd>
                      <a href="tel:+441632960871">{PHONE}</a>
                    </dd>
                  </div>
                </dl>
              </Stop>
              <Bend from="left" />

              <Stop side="right" paint="1" labelledBy="first-title" id="first-lesson">
                <h2 id="first-title">Your first hour</h2>
                <ol className={s.hour}>
                  {FIRST_HOUR.map(([minute, what, how]) => (
                    <li key={minute}>
                      <span className={s.minute}>
                        {minute}
                        <span> min</span>
                      </span>
                      <h3>{what}</h3>
                      <p>{how}</p>
                    </li>
                  ))}
                </ol>
              </Stop>
              <Bend from="right" />

              <Stop side="left" labelledBy="plan-title" id="plan">
                <h2 id="plan-title">How long, how much?</h2>
                <Plan />
              </Stop>
              <Bend from="left" />

              <Stop side="right" paint="2" labelledBy="theory-title" id="theory">
                <h2 id="theory-title">Theory, with the lights on</h2>
                <p className={s.intro}>
                  Eight evenings, Tuesdays and Thursdays from 18:30 to 20:00. The next course runs
                  from 12 January to 4 February and costs {euro(PRICE.theory)}. Try three questions
                  now.
                </p>
                <Quiz />
              </Stop>
              <Bend from="right" />

              <Stop
                side="left"
                paint="3"
                labelledBy="motorway-title"
                id="motorway"
                className={s.motorway}
              >
                <div className={s.sign}>
                  <div>
                    <h2 id="motorway-title">Motorway</h2>
                    <p>
                      Two hours, out to the coast and back. {euro(PRICE.motorway)}. We go once town
                      driving feels easy, never before.
                    </p>
                    <ul>
                      <li>Join at the speed of the traffic</li>
                      <li>Keep right, keep your distance</li>
                      <li>Overtake, then move back in</li>
                      <li>Leave without braking too early</li>
                    </ul>
                  </div>
                  <svg viewBox="0 0 300 420" aria-hidden="true">
                    <path d="M110 420V74" />
                    <path d="M110 330Q110 262 158 224L222 172" />
                    <path className={s.tip} d="M110 0L160 84H60Z" />
                    <path className={s.tip} d="M278 126L247 208L191 138Z" />
                  </svg>
                </div>
              </Stop>

              <div className={s.night} data-night="">
                <Bend from="left" />
                <Stop side="right" paint="4" labelledBy="night-title" id="night">
                  <h2 id="night-title">Then the same roads, in the dark</h2>
                  <div className={s.nightText}>
                    <p>
                      Ninety minutes, starting after sunset. {euro(PRICE.night)}. The streets you
                      know look different when all you have is your own light.
                    </p>
                    <p>
                      You practise dipping in time, reading a wet road, and spotting the cyclist
                      without a lamp. Then we stop for tea.
                    </p>
                  </div>
                </Stop>
                <div className={s.nightEnd}>
                  <Stop side="right">{null}</Stop>
                </div>
              </div>
              <Bend from="right" />

              <Stop side="left" labelledBy="crew-title" id="instructors">
                <h2 id="crew-title">Who sits next to you</h2>
                <Crew />
              </Stop>
              <Bend from="left" />

              <Stop side="right" paint="5" labelledBy="test-title" id="test">
                <h2 id="test-title">Passing on the first try</h2>
                <div className={s.test}>
                  <ul className={s.habits}>
                    {HABITS.map(([title, text]) => (
                      <li key={title}>
                        <h3>{title}</h3>
                        <p>{text}</p>
                      </li>
                    ))}
                  </ul>
                  <table className={s.dates}>
                    <caption>Test days 2027, with our cars</caption>
                    <tbody>
                      {TEST_DAYS.map(([iso, day, places]) => (
                        <tr key={iso}>
                          <th scope="row">
                            <time dateTime={iso}>{day}</time>
                          </th>
                          <td>{places}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td colSpan={2}>
                          Test day costs {euro(PRICE.testDay)}: your own instructor, the car you
                          know, and a warm-up lap.
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </Stop>
              <Bend from="right" />

              <Stop side="left" labelledBy="sign-title" id="sign-up" className={s.last} bay>
                <h2 id="sign-title">Get in</h2>
                <div className={s.signUp}>
                  <SignUp />
                  <address>
                    <p>
                      Bremmel Driving School
                      <br />
                      Tramhof 14, Varnholt
                    </p>
                    <p>
                      Monday to Friday, 10:00 to 18:00
                      <br />
                      Saturday, 9:00 to 13:00
                    </p>
                    <p>
                      <a href="tel:+441632960871">{PHONE}</a>
                      <br />
                      <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
                    </p>
                  </address>
                </div>
              </Stop>
            </Route>
          </main>

          <footer className={s.footer}>
            <p>
              Age, eyesight and paperwork rules differ. Bring your ID and we check them with you.
            </p>
            <a href="#top">Drive back up</a>
          </footer>
        </div>
      </div>
    </ChoiceProvider>
  );
}
