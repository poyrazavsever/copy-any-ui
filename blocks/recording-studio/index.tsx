import { Onest } from "next/font/google";
import type { CSSProperties } from "react";
import { ClapperProvider } from "./clapper";
import { KIT } from "./data";
import { Diary } from "./diary";
import { Echoes } from "./echoes";
import { Hero } from "./hero";
import s from "./recording-studio.module.css";

const onest = Onest({ subsets: ["latin"] });

const theme = {
  "--page-bg": "#f7f4ef",
  "--page-fg": "#0c333b",
  "--page-muted": "#4a666b",
  "--page-water": "#0c3b44",
  "--page-water-fg": "#f7f4ef",
  "--page-water-line": "#35626a",
  "--page-accent": "#ff9f5e",
  "--page-accent-fg": "#0c333b",
  "--page-floor": "#ffffff",
  "--page-line": "#cfd6d3",
  "--font-display": onest.style.fontFamily,
  "--font-body": onest.style.fontFamily,
} as CSSProperties;

const WAY = [
  ["By train", "Garrow Ness is the last stop. Walk towards the smell of tar, eleven minutes."],
  [
    "By van",
    "Back it down the slip to the big doors. They are 3.6 m wide and the piano is behind them.",
  ],
  [
    "By boat",
    "Two hours either side of high water, if you ring first. It has happened four times.",
  ],
] as const;

export default function RecordingStudioPage() {
  return (
    <ClapperProvider>
      <div className={s.root} style={theme}>
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Hauled Out
          </a>
          <nav aria-label="Main">
            <a href="#rooms">Rooms</a>
            <a href="#kit">Kit</a>
            <a href="#people">People</a>
            <a href="#dates">Dates and rates</a>
            <a href="#way">Way here</a>
          </nav>
        </header>

        <main id="top">
          <Hero />
          <Echoes />

          <section className={s.kit} id="kit" aria-labelledby="kit-title">
            <h2 id="kit-title">All of it is in the price</h2>
            {KIT.map((k) => (
              <div key={k.name}>
                <h3>{k.name}</h3>
                <dl>
                  {k.items.map(([name, line]) => (
                    <div key={name}>
                      <dt>{name}</dt>
                      <dd>{line}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </section>

          <section className={s.people} id="people" aria-labelledby="people-title">
            <h2 id="people-title" className={s.hide}>
              Two people
            </h2>
            <div>
              <p>“I move the microphone two centimetres and go and make tea.”</p>
              <h3>Solveig Anker</h3>
              <p>At the desk. Recorded brass bands for radio, then wanted windows.</p>
            </div>
            <div>
              <p>“If it still sounds like a shed, I have done my job.”</p>
              <h3>Baptiste Oduya</h3>
              <p>Tunes the piano, mends the rest. Built boats in here until 2011.</p>
            </div>
          </section>

          <Diary />

          <section className={s.way} id="way" aria-labelledby="way-title">
            <h2 id="way-title">At the end of the quay</h2>
            <svg viewBox="0 0 1440 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <path
                d="M0 176C220 150 330 214 560 188C760 166 850 120 1040 134C1200 146 1300 96 1440 104V260H0Z"
                className={s.sea}
              />
              <path
                d="M150 96H360C470 96 520 136 640 140C800 144 880 84 1030 88L1090 94"
                className={s.path}
              />
              <path d="M0 96H150" className={s.railway} />
              <circle cx="150" cy="96" r="13" className={s.dot} />
              <g transform="rotate(7 1130 104)">
                <rect x="1092" y="62" width="92" height="76" className={s.shedMark} />
                <path d="M1092 100H1184" className={s.ridge} />
              </g>
              <path d="M1128 142L1114 214M1148 145L1134 217" className={s.slipMark} />
            </svg>
            <dl>
              {WAY.map(([how, line]) => (
                <div key={how}>
                  <dt>{how}</dt>
                  <dd>{line}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className={s.asked} aria-labelledby="asked-title">
            <h2 id="asked-title">Before you load the van</h2>
            <div>
              <details open>
                <summary>Can we bring our own engineer?</summary>
                <p>
                  Please do. Solveig shows them the desk for half an hour, then stays out of the
                  way.
                </p>
              </details>
              <details>
                <summary>Do we get the whole shed?</summary>
                <p>
                  You get the room you hire, the desk and the kitchen. We never book two loud rooms
                  at once, so nobody drums through your ballad.
                </p>
              </details>
              <details>
                <summary>What do we take home?</summary>
                <p>
                  Every track, unmixed, on your own drive the same day. We keep a copy for a year.
                </p>
              </details>
              <details>
                <summary>What if somebody is ill?</summary>
                <p>Ring before eight that morning and we move the date once, free of charge.</p>
              </details>
            </div>
          </section>
        </main>

        <footer className={s.footer}>
          <p className={s.brand}>Hauled Out</p>
          <address>
            The Boat Shed, North Quay
            <br />
            Garrow Ness
          </address>
          <p>
            Monday to Saturday, 9 to 20
            <br />
            Kettle on from half past eight
          </p>
          <p>
            <a href="tel:+441632960896">01632 960896</a>
            <br />
            <a href="mailto:desk@hauledout.example">desk@hauledout.example</a>
          </p>
        </footer>
      </div>
    </ClapperProvider>
  );
}
