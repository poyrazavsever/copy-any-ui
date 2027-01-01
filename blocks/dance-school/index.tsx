import { Archivo } from "next/font/google";
import type { CSSProperties } from "react";
import { Cloth } from "./cloth";
import s from "./dance-school.module.css";
import { HeroFloor } from "./hero-floor";
import { Prices } from "./prices";
import { folds, sampleLoop } from "./ribbon";
import { StepPlayer } from "./step-player";
import { Teachers } from "./teachers";
import { Week } from "./week";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"] });

const theme = {
  "--page-bg": "#c9e3f7",
  "--page-fg": "#45091c",
  "--page-muted": "#6a2c40",
  "--page-accent": "#d3172a",
  "--page-accent-fg": "#ffffff",
  "--page-back": "#8c0f27",
  "--page-pale": "#eaf5fd",
  "--page-mark": "#a9cfeb",
  "--page-line": "rgba(69, 9, 28, 0.18)",
  "--font-display": archivo.style.fontFamily,
  "--font-body": archivo.style.fontFamily,
} as CSSProperties;

const SHOW = [
  ["18:00", "The five to sevens", "Ballet, seven minutes, one lost shoe"],
  ["18:10", "Monday waltz", "Twelve people who had never danced in January"],
  ["18:20", "Tap, both classes", "No music, only the floor"],
  ["18:35", "Street", "Ages 8 to 15, then the grown-ups, then all of them"],
  ["19:00", "Everybody salsa", "You too. The chairs go to the side"],
] as const;

const curtain = folds(
  sampleLoop([
    [-80, 150],
    [180, 60],
    [420, 190],
    [620, 90],
    [840, 170],
    [1090, 50],
    [1300, 180],
    [1560, 90],
    [1700, 500],
    [-200, 500],
  ]),
  0,
  154,
  [22, 40],
);

export default function DanceSchoolPage() {
  return (
    <div className={s.root} style={theme}>
      <header className={s.header}>
        <a className={s.brand} href="#top">
          Left First
        </a>
        <nav aria-label="Main">
          <a href="#steps">Steps</a>
          <a href="#week">Timetable</a>
          <a href="#teachers">Teachers</a>
          <a href="#prices">Prices</a>
          <a href="#show">The show</a>
        </nav>
        <a className={s.button} href="#trial">
          Trial hour, £5
        </a>
      </header>

      <main id="top">
        <section className={s.hero}>
          <div className={s.intro}>
            <h1>
              First
              <br />
              position,
              <br />
              no mirrors
            </h1>
            <p>
              A dance school in Kettlesham for grown-ups and children. You look at the floor, then
              at each other.
            </p>
            <a className={s.button} href="#week">
              Find your hour
            </a>
          </div>
          <HeroFloor />
        </section>

        <section className={s.steps} id="steps" aria-labelledby="steps-title">
          <h2 id="steps-title">Five styles, learned from the ground up</h2>
          <StepPlayer />
        </section>

        <Week />
        <Teachers />
        <Prices />

        <section className={s.show} id="show" aria-labelledby="show-title">
          <svg viewBox="0 0 1440 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <Cloth folds={curtain} slots={curtain.length} />
          </svg>
          <div className={s.showHead}>
            <h2 id="show-title">
              One show,
              <br />
              12 June
            </h2>
            <p>
              Saturday 12 June 2027 in our own hall, doors at 17:30. Tickets are £6 at the desk from
              1 May, children under twelve come in free.
            </p>
          </div>
          <ol>
            {SHOW.map(([time, name, line]) => (
              <li key={time}>
                <span>{time}</span>
                <b>{name}</b>
                <p>{line}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={s.asked} aria-labelledby="asked-title">
          <h2 id="asked-title">Before you come</h2>
          <dl>
            <div>
              <dt>What do I wear?</dt>
              <dd>Anything you can bend your knees in. Socks or bare feet for the first hour.</dd>
            </div>
            <div>
              <dt>Do I need a partner?</dt>
              <dd>
                No. In waltz and salsa we change partners every few minutes, unless you would rather
                not.
              </dd>
            </div>
            <div>
              <dt>Why no mirrors?</dt>
              <dd>
                Because people with mirrors watch themselves. You learn sooner by feeling where your
                weight is.
              </dd>
            </div>
            <div>
              <dt>Can I sit and watch my child?</dt>
              <dd>
                In the first and last week of term, yes. In between there is a bench and a kettle in
                the hall.
              </dd>
            </div>
          </dl>
        </section>
      </main>

      <footer className={s.footer}>
        <p className={s.brand}>Left First</p>
        <address>
          The Old Drill Hall, 3 Bobbin Yard
          <br />
          Kettlesham
        </address>
        <p>
          Spring term, 11 January to 27 March
          <br />
          Monday to Thursday and Saturday
        </p>
        <p>
          <a href="tel:+441632960284">01632 960284</a>
          <br />
          <a href="mailto:hello@leftfirst.example">hello@leftfirst.example</a>
        </p>
      </footer>
    </div>
  );
}
