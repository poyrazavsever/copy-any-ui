import { Darker_Grotesque, Mukta } from "next/font/google";
import type { CSSProperties } from "react";
import { Book } from "./book";
import { ChoiceProvider } from "./choice";
import { Courses } from "./courses";
import { COURSES, GROUP } from "./data";
import { Day } from "./day";
import { POSES, Surfer } from "./figure";
import { Finder } from "./finder";
import s from "./surf-school.module.css";

const display = Darker_Grotesque({ subsets: ["latin"] });
const body = Mukta({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });

const theme = {
  "--page-bg": "#f7fbfa",
  "--page-fg": "#04343d",
  "--page-muted": "#41666b",
  "--page-accent": "#ff5f1f",
  "--page-accent-fg": "#04262d",
  "--page-glass": "#cfe8e1",
  "--page-water": "#0b7f86",
  "--page-deep": "#04343d",
  "--page-line": "#b9d3ce",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const STEPS = [
  { name: "Paddle", text: "Toes at the tail, eyes on the beach. Six strong strokes." },
  { name: "Push", text: "Hands flat beside your ribs. Chest up, hips still down." },
  { name: "Step", text: "Front foot between your hands. This is the one you will practise." },
  { name: "Stand", text: "Knees soft, arms out, look where you want to go." },
];

const TIMES = [
  { at: "11:00", minutes: 25, what: "Suits on, boards down the slip" },
  { at: "11:25", minutes: 30, what: "All four steps on dry sand" },
  { at: "11:55", minutes: 55, what: "In the water, never deeper than your waist" },
  { at: "12:50", minutes: 10, what: "Last wave, then tea" },
];

const TEACHERS = [
  {
    name: "Solveig Aune",
    text: "Started the school with six boards and a van. Runs the sand part.",
  },
  { name: "Rhodri Penhale", text: "Beach lifeguard for nine summers. Decides if we go in." },
  { name: "Yuki Tamura", text: "Teaches the children, and the adults who ask for her." },
];

export default function SurfSchoolPage() {
  const next = COURSES[0].starts[0];
  return (
    <ChoiceProvider>
      <div className={s.root} style={theme}>
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Norrick Surf School
          </a>
          <nav aria-label="Main">
            <a href="#day">Tomorrow</a>
            <a href="#courses">Courses</a>
            <a href="#board">Your board</a>
            <a href="#cold">Cold?</a>
            <a href="#book">Book</a>
          </nav>
        </header>

        <main id="top">
          <section className={s.hero}>
            {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
            <img
              src="/blocks/surf-school/shore.webp"
              alt="A beach from straight above: pale sand, a curved line of white surf, deep green sea"
              width={1780}
              height={1000}
            />
            <div>
              <h1>Tomorrow you stand up</h1>
              <p>
                Next lesson Saturday 15 May, {next.time} to 13:00. {GROUP - next.taken} places left.
              </p>
              <a className={s.button} href="#book">
                Book for £{COURSES[0].pounds}
              </a>
            </div>
          </section>

          <Day />
          <Courses />

          <section className={s.steps} id="steps" aria-labelledby="steps-title">
            <h2 id="steps-title">Lie, push, step, stand</h2>
            <ol className={s.poses}>
              {STEPS.map((step, i) => (
                <li key={step.name}>
                  <svg viewBox="-130 -160 260 190" aria-hidden="true">
                    <path
                      d="M-122 2Q-60-2 20-1Q84-2 124-14Q100 12 20 12Q-90 13-122 2Z"
                      className={s.rideBoard}
                    />
                    <Surfer pose={POSES[i]} />
                  </svg>
                  <h3>{step.name}</h3>
                  <p>{step.text}</p>
                </li>
              ))}
            </ol>
            <ol className={s.times} aria-label="The first two hours">
              {TIMES.map((t) => (
                <li key={t.at} style={{ "--minutes": t.minutes } as CSSProperties}>
                  <b>{t.at}</b>
                  {t.what}
                </li>
              ))}
            </ol>
          </section>

          <Finder />

          <section className={s.cold} id="cold" aria-labelledby="cold-title">
            <div className={s.cliffs}>
              {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
              <img
                src="/blocks/surf-school/cliffs.webp"
                alt="Dark cliffs with white water breaking along their foot"
                width={1700}
                height={1050}
                loading="lazy"
              />
            </div>
            <h2 id="cold-title">Cold, yes. Brave, no.</h2>
            <dl>
              <div>
                <dt>How cold is it?</dt>
                <dd>
                  About eleven degrees in May. In five millimetres of neoprene your face notices,
                  the rest does not.
                </dd>
              </div>
              <div>
                <dt>I am afraid of waves</dt>
                <dd>
                  Say so at the hut. You can stay knee deep the whole lesson, and nobody will talk
                  you further out.
                </dd>
              </div>
              <div>
                <dt>Do I have to swim?</dt>
                <dd>
                  Yes, fifty metres, calmly. You will not need it, but we want to know you can.
                  Children from eight.
                </dd>
              </div>
              <div>
                <dt>When do you call it off?</dt>
                <dd>
                  Over a metre and a half, in thunder, or in strong wind. You hear from us by seven
                  that morning.
                </dd>
              </div>
            </dl>
          </section>

          <section className={s.teachers} aria-labelledby="teachers-title">
            <h2 id="teachers-title">Two of them, eight of you</h2>
            <ul>
              {TEACHERS.map((t) => (
                <li key={t.name}>
                  <h3>{t.name}</h3>
                  <p>{t.text}</p>
                </li>
              ))}
            </ul>
          </section>

          <Book />
        </main>

        <footer className={s.footer}>
          <p className={s.brand}>Norrick Surf School</p>
          <address>The green hut, North Slip, Norrick Bay</address>
          <p>
            <a href="tel:+441632960284">01632 960284</a>
          </p>
          <p>
            <a href="mailto:hut@norricksurf.example">hut@norricksurf.example</a>
          </p>
        </footer>
      </div>
    </ChoiceProvider>
  );
}
