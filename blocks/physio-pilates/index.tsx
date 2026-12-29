import { Instrument_Sans, Tenor_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { BookingProvider } from "./booking";
import { Breathing } from "./breathing";
import s from "./physio-pilates.module.css";
import { pose } from "./pose";
import { Reformer } from "./reformer";
import { Room } from "./room";
import { PACKS, type Teacher } from "./studio";
import { Waiting } from "./waiting";
import { SeeHours, Week } from "./week";

const display = Tenor_Sans({ subsets: ["latin"], weight: "400" });
const body = Instrument_Sans({ subsets: ["latin"], weight: ["400", "500", "600"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#551022",
  "--sec-muted": "#7c4650",
  "--sec-accent": "#6d1430",
  "--sec-accent-fg": "#ffffff",
  "--sec-clay": "#dfab9b",
  "--sec-clay-soft": "#f7e9e3",
  "--sec-on-clay": "#6a2030",
  "--sec-line": "#e4cdc6",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const SENTENCES = [
  "Come ten minutes early, in socks, and tell your teacher what hurts.",
  "They set the springs, the straps and the headrest to fit you.",
  "You lie down, press the bar away, and let the carriage bring you home.",
  "For fifty minutes somebody talks you through it, and you may stop whenever you like.",
  "Then you get up slowly, and tomorrow you may find a muscle you had forgotten.",
];

const BRIDGE = [
  {
    breath: "Breathe in",
    text: "Lie long, feet on the bar, arms heavy.",
    pose: pose(0, 0, 1),
    curve: "M0 50C70 50 130 10 210 10",
  },
  {
    breath: "Breathe out",
    text: "Roll your hips and back up, slowly, until you rest on your shoulders.",
    pose: pose(0, 0.62, 0),
    curve: "M0 10C70 10 130 50 210 50",
  },
  {
    breath: "Breathe in",
    text: "Keep the hips high and press the carriage away.",
    pose: pose(70, 0.62, 1),
    curve: "M0 50C70 50 130 10 210 10",
  },
];

const PEOPLE: { name: Teacher; last: string; text: string }[] = [
  {
    name: "Sunniva",
    last: "Dahl",
    text: "Danced for eleven years, now teaches most of the Strong hours. Counts out loud and never past ten.",
  },
  {
    name: "Beatriz",
    last: "Couto",
    text: "Opened the studio in 2016. If you have never seen a reformer, start with her.",
  },
  {
    name: "Jiho",
    last: "Park",
    text: "Runs marathons and knows stiff hips. Good with people who say they cannot touch their toes.",
  },
  {
    name: "Anouk",
    last: "Verlinden",
    text: "Holds an extra qualification in exercise during and after pregnancy. Teaches every Prenatal hour.",
  },
];

export default function PhysioPilatesPage() {
  return (
    <BookingProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a href="#top" className={s.brand}>
            Slow Carriage
          </a>
          <nav aria-label="Main">
            <a href="#first">First class</a>
            <a href="#teachers">Teachers</a>
            <a href="#prices">Prices</a>
            <a href="#care">Pregnancy and injuries</a>
            <a href="#visit">Find us</a>
          </nav>
          <a href="#week" className={s.headBook}>
            Book
          </a>
        </header>

        <main>
          <section className={s.hero} aria-labelledby="hero-title">
            <div className={s.stage}>
              <div className={s.intro}>
                <h1 id="hero-title">Eight reformers, one hour</h1>
                <p>
                  Pilates in small classes on Ropewalk Yard, Aldersea. £24 a class, your first is
                  £12.
                </p>
              </div>
              <Breathing />
            </div>
            <Week />
          </section>

          <Room />

          <section className={s.first} id="first" aria-labelledby="first-title">
            <h2 id="first-title">Your first class, in five sentences</h2>
            <ol>
              {SENTENCES.map((sentence) => (
                <li key={sentence}>{sentence}</li>
              ))}
            </ol>
          </section>

          <section className={s.bridge} aria-labelledby="bridge-title">
            <div className={s.bridgeHead}>
              <h2 id="bridge-title">The bridge</h2>
              <p>
                One movement from the Basics hour. Three breaths, then breathe out, come home and
                roll down.
              </p>
            </div>
            <ol>
              {BRIDGE.map((step, i) => (
                <li key={step.text}>
                  <svg viewBox="236 30 630 304" aria-hidden="true">
                    <path className={s.line} d="M236 330H866" />
                    <Reformer pose={step.pose} />
                  </svg>
                  <svg
                    className={s.curve}
                    viewBox="0 0 210 60"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path d={step.curve} />
                  </svg>
                  <h3>
                    <span className={s.hidden}>Position {i + 1}: </span>
                    {step.breath}
                  </h3>
                  <p>{step.text}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className={s.teachers} id="teachers" aria-labelledby="teachers-title">
            <h2 id="teachers-title">Four people who will learn your name</h2>
            <ul>
              {PEOPLE.map((person) => (
                <li key={person.name}>
                  <h3>
                    {person.name} <span>{person.last}</span>
                  </h3>
                  <p>{person.text}</p>
                  <SeeHours teacher={person.name} />
                </li>
              ))}
            </ul>
          </section>

          <section className={s.prices} id="prices" aria-labelledby="prices-title">
            <h2 id="prices-title">Prices</h2>
            <table>
              <thead className={s.hidden}>
                <tr>
                  <th scope="col">What</th>
                  <th scope="col">Valid for</th>
                  <th scope="col">Per class</th>
                  <th scope="col">Price</th>
                </tr>
              </thead>
              <tbody>
                {PACKS.map((pack) => (
                  <tr key={pack.id}>
                    <th scope="row">{pack.name}</th>
                    <td>{pack.valid}</td>
                    <td>{pack.classes > 1 ? `£${pack.price / pack.classes} a class` : ""}</td>
                    <td>£{pack.price}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>
              One credit is one class, any level. A friend who is new comes with you for free, once,
              in a Basics hour. No membership and nothing that renews by itself.
            </p>
          </section>

          <section className={s.care} id="care" aria-labelledby="care-title">
            <h2 id="care-title">Pregnant, injured or unsure? Talk to us first.</h2>
            <div className={s.careText}>
              <h3>Pregnant</h3>
              <p>
                Ask your midwife or doctor whether this kind of exercise suits you, then come to a
                Prenatal hour. From about 16 weeks we avoid long spells flat on your back, and Anouk
                changes the movements for you.
              </p>
              <h3>After a birth</h3>
              <p>
                Wait until your postnatal check, longer after a caesarean, and start again when your
                doctor or midwife agrees.
              </p>
              <h3>Injury, operation or a condition</h3>
              <p>
                Ask the person who treats you what you should leave out, and tell your teacher
                before class. Our classes are exercise. They do not replace physiotherapy or medical
                care.
              </p>
              <p className={s.stop}>
                Stop and tell us at once if you feel pain, dizziness or trouble breathing. In
                pregnancy, also stop for bleeding, leaking fluid or regular tightenings, and call
                your maternity unit straight away. For chest pain, call 999.
              </p>
            </div>
          </section>

          <Waiting />

          <section className={s.bring} aria-labelledby="bring-title">
            <h2 id="bring-title">Bring socks. We have the rest.</h2>
            <dl>
              <div>
                <dt>Bring</dt>
                <dd>Socks with grips, a bottle of water, clothes you can bend in.</dd>
              </div>
              <div>
                <dt>Leave at home</dt>
                <dd>Shoes to train in, big jewellery, anything with a zip down the back.</dd>
              </div>
              <div>
                <dt>Here for you</dt>
                <dd>Towels, lockers, a shower, tea. Grip socks for £9 if you forgot yours.</dd>
              </div>
            </dl>
          </section>
        </main>

        <footer className={s.footer} id="visit">
          <address>
            Slow Carriage
            <br />6 Ropewalk Yard, first floor
            <br />
            Aldersea
          </address>
          <p>
            The door opens 15 minutes before each class and closes when it starts. There are 19
            steps and no lift, so call us if stairs are hard and we will tell you honestly what we
            can do.
          </p>
          <p>
            <a href="tel:+441632960582">01632 960582</a>
            <a href="mailto:hello@slowcarriage.example">hello@slowcarriage.example</a>
          </p>
        </footer>
      </div>
    </BookingProvider>
  );
}
