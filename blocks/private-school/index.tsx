import { Plus } from "lucide-react";
import { Funnel_Sans, Parkinsans } from "next/font/google";
import type { CSSProperties } from "react";
import { AgeProvider } from "./age";
import { Clubs } from "./clubs";
import { clock, QUESTIONS, REGISTER, WAYS } from "./data";
import { Day } from "./day";
import { Desk } from "./desk";
import { Fees } from "./fees";
import { Food } from "./food";
import s from "./private-school.module.css";
import { Taught } from "./taught";
import { ThingArt } from "./things";
import { Visit } from "./visit";

const display = Parkinsans({ subsets: ["latin"] });
const body = Funnel_Sans({ subsets: ["latin"] });

const theme = {
  "--page-bg": "#ffffff",
  "--page-fg": "#123a30",
  "--page-muted": "#48645b",
  "--page-accent": "#d8341c",
  "--page-accent-fg": "#ffffff",
  "--page-accent-deep": "#b02611",
  "--page-green": "#0f4a3a",
  "--page-green-fg": "#ffffff",
  "--page-green-muted": "#bcd9cf",
  "--page-green-line": "#3c7263",
  "--page-sky": "#a6dbf7",
  "--page-sky-pale": "#e6f5fd",
  "--page-sky-muted": "#2f5a5c",
  "--page-line": "#c6d6d1",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const LINKS = [
  ["The day", "#day"],
  ["Lessons", "#lessons"],
  ["Clubs", "#clubs"],
  ["Fees", "#fees"],
  ["Questions", "#questions"],
] as const;

const PENCILS = [0, 1, 2, 3, 4, 5, 6, 7];
const LONGEST = Math.max(...WAYS.map((w) => w.minutes));

const BURSARY = [
  [
    "Who can ask",
    "Families who live on less than about £55,000 a year. If you earn more and something has changed, ask anyway.",
  ],
  [
    "How much",
    "A quarter, half, three quarters or all of the fee. We look at it again every spring.",
  ],
  ["By when", "Write to the bursar by Friday 26 February. You have an answer by Friday 19 March."],
  ["Who knows", "The bursar and two governors. Teachers and pupils are not told."],
] as const;

export default function PrivateSchoolPage() {
  return (
    <div className={s.root} style={theme}>
      <header className={s.header}>
        <a className={s.brand} href="#top">
          Hollinsey School
        </a>
        <nav aria-label="Main">
          {LINKS.map(([name, href]) => (
            <a key={href} href={href}>
              {name}
            </a>
          ))}
        </nav>
        <a className={s.cta} href="#visit">
          Come and look
        </a>
      </header>

      <main>
        <AgeProvider>
          <Desk />
          <Day />
          <Taught />
          <Food />
          <Clubs />
        </AgeProvider>
        <Fees />

        <section className={s.bursary} id="bursaries" aria-labelledby="bursary-title">
          <svg viewBox="0 0 640 600" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
            <title>Eight pencils, one of them blue</title>
            {PENCILS.map((n) => {
              const on = n === 5;
              return (
                <g key={n} transform={`translate(${24 + n * 76} ${on ? 90 : 190})`}>
                  <path d="M0 100 30 4l30 96Z" fill="#f2c48d" />
                  <path d="M39 100 30 4l30 96Z" fill="#dba165" />
                  <path d="M20 36 30 4l10 32Z" fill="#0f4a3a" />
                  <path d="M0 100h60v500H0Z" fill={on ? "#93d3f5" : "#ffffff"} />
                  <path d="M42 100h18v500H42Z" fill={on ? "#58a8d2" : "#efc9c1"} />
                </g>
              );
            })}
          </svg>
          <div>
            <h2 id="bursary-title">One place in eight is paid by the school</h2>
            <p>
              Of our 312 pupils, 39 pay part of the fee or nothing at all. The money comes from
              former pupils and from the rent of the hall.
            </p>
            <dl>
              {BURSARY.map(([what, text]) => (
                <div key={what}>
                  <dt>{what}</dt>
                  <dd>{text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className={s.ways} id="ways" aria-labelledby="ways-title">
          <div className={s.waysHead}>
            <h2 id="ways-title">When to leave home</h2>
            <p>
              Register is at {clock(REGISTER)}. There is no car park, and the street is closed to
              cars from 8:00 to 9:00.
            </p>
          </div>
          <ul>
            {WAYS.map((w) => (
              <li key={w.from}>
                <p>
                  {w.from} <span>{w.how}</span>
                </p>
                <div>
                  <span style={{ "--part": w.minutes / LONGEST } as CSSProperties}>
                    <b>{clock(REGISTER - w.minutes)}</b>
                    <i>{w.minutes} min</i>
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <Visit />

        <section className={s.questions} id="questions" aria-labelledby="questions-title">
          <h2 id="questions-title">Parents ask, the head answers</h2>
          <div>
            {QUESTIONS.map(([q, a], n) => (
              <details key={q} open={n === 0}>
                <summary>
                  {q}
                  <Plus size={24} aria-hidden="true" />
                </summary>
                <p>{a}</p>
              </details>
            ))}
            <p className={s.signed}>Yusra Lindqvist, head teacher</p>
          </div>
        </section>
      </main>

      <footer className={s.footer}>
        <ThingArt id="bag" className={s.footBag} />
        <p>
          <b>Hollinsey School</b>4 Orchard Steps, Hollinsey
          <br />
          Office open on school days, 8:00 to 16:30
        </p>
        <p>
          <a href="tel:+441632960284">01632 960284</a>
          <a href="mailto:office@hollinsey.example">office@hollinsey.example</a>
        </p>
        <nav aria-label="Footer">
          {LINKS.map(([name, href]) => (
            <a key={href} href={href}>
              {name}
            </a>
          ))}
        </nav>
      </footer>
    </div>
  );
}
