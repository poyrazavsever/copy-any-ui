import { Mulish, Passion_One } from "next/font/google";
import type { CSSProperties } from "react";
import { BoxProvider } from "./box";
import { Crate } from "./crate";
import s from "./farm-box.module.css";
import { Heap } from "./heap";
import { Order } from "./order";
import { Year } from "./year";

const passion = Passion_One({ subsets: ["latin"], weight: "400" });
const mulish = Mulish({ subsets: ["latin"] });

const theme = {
  "--page-bg": "#f5faff",
  "--page-fg": "#3a1030",
  "--page-muted": "#6c4a63",
  "--page-accent": "#b9e04a",
  "--page-accent-fg": "#2c0a24",
  "--page-beet": "#7c1657",
  "--page-deep": "#4b0d37",
  "--page-sky": "#d6ebff",
  "--page-sun": "#ffc64d",
  "--page-line": "#d3c9d8",
  "--font-display": passion.style.fontFamily,
  "--font-body": mulish.style.fontFamily,
} as CSSProperties;

/** Time of day, and how far the day has gone (0 to 1). */
const DAY = [
  { at: "5:40", far: 0, what: "Cut", text: "Kale and corn first, while the dew is on them." },
  { at: "9:15", far: 0.28, what: "Wash", text: "Roots in cold water. Tomatoes never." },
  {
    at: "11:30",
    far: 0.46,
    what: "Pack",
    text: "Heavy things down, soft things up, your swaps last.",
  },
  { at: "15:00", far: 0.72, what: "Drive", text: "One van, two cargo bikes, 160 crates." },
  { at: "17:00", far: 0.88, what: "Ring", text: "Twice. Then it is yours." },
];

/** Furrows that run to one point on the horizon. */
const FURROWS = [-9, -7, -5, -3.4, -2, -0.8, 0.4, 1.6, 2.9, 4.4, 6.2, 8.4];

export default function FarmBoxPage() {
  return (
    <BoxProvider>
      <div className={s.root} style={theme}>
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Hollowmead Farm
          </a>
          <nav aria-label="Main">
            <a href="#order">This week</a>
            <a href="#year">The year</a>
            <a href="#cook">Cook</a>
            <a href="#farm">The farm</a>
          </nav>
        </header>

        <main id="top">
          <section className={s.hero}>
            <h1>The box from the field</h1>
            <Crate />
          </section>

          <Order />
          <Year />

          <section className={s.day} aria-labelledby="day-title">
            <h2 id="day-title">Field to door in one day</h2>
            <ol>
              {DAY.map((d) => (
                <li key={d.at} style={{ "--far": d.far } as CSSProperties}>
                  <time>{d.at}</time>
                  <p>
                    <b>{d.what}.</b> {d.text}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          <section className={s.cook} id="cook" aria-labelledby="cook-title">
            <h2 id="cook-title">Two suppers, four lines each</h2>
            <article>
              <Heap id="squash" single />
              <h3>Squash, left alone</h3>
              <ol>
                <li>Cut it into eight. Keep the skin, you can eat it.</li>
                <li>Oil, salt, 200 degrees, forty minutes.</li>
                <li>Kale on top for the last five, until it crackles.</li>
                <li>Yoghurt, lemon, done.</li>
              </ol>
            </article>
            <article>
              <Heap id="corn" single />
              <h3>Corn in a hot pan</h3>
              <ol>
                <li>Slice the corn off the cob, dice a courgette.</li>
                <li>A very hot pan, butter, and do not stir for two minutes.</li>
                <li>Halved tomatoes in, lid on, heat off.</li>
                <li>Eat it with bread and a spoon.</li>
              </ol>
            </article>
          </section>

          <section className={s.farm} id="farm" aria-labelledby="farm-title">
            <div>
              <h2 id="farm-title">Eleven hectares, five people, one tired dog</h2>
              <p>
                Gudrun Pask took the farm over from an aunt in 2009 and stopped spraying the same
                spring. Forty kinds of vegetables grow here now, in strips, so that no beetle gets
                too comfortable.
              </p>
              <p>
                Come and look: the gate is open on Thursdays until 19:00. Pitch Lane, Osterby.{" "}
                <a href="tel:+441632960571">01632 960571</a>,{" "}
                <a href="mailto:gudrun@hollowmead.example">gudrun@hollowmead.example</a>
              </p>
            </div>
            <svg viewBox="0 0 1440 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
              <path d="M0 150C220 96 420 92 640 128S1120 150 1440 84V420H0Z" className={s.hill} />
              <path d="M0 196H1440V420H0Z" className={s.earth} />
              {FURROWS.map((x) => (
                <path
                  key={x}
                  d={`M900 196L${900 + x * 260} 420H${900 + (x + 0.62) * 260}Z`}
                  className={s.row}
                />
              ))}
              <path d="M330 196V150L372 118L414 150V196Z" className={s.barn} />
              <path d="M414 196V150L372 118H500L542 150V196Z" className={s.roof} />
              <path d="M356 196V166H388V196Z" className={s.gate} />
            </svg>
          </section>
        </main>

        <footer className={s.footer}>
          <p className={s.brand}>Hollowmead Farm</p>
          <p>The crate is ours, please put it out. The peelings are yours.</p>
        </footer>
      </div>
    </BoxProvider>
  );
}
