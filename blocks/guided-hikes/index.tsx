import { Sofia_Sans, Sofia_Sans_Condensed } from "next/font/google";
import type { CSSProperties } from "react";
import { Book } from "./book";
import { ChoiceProvider } from "./choice";
import { climb, GROUP, length, RIDGE, roughHours } from "./data";
import { Day } from "./day";
import s from "./guided-hikes.module.css";
import { Hard } from "./hard";
import { HeroLine } from "./hero-line";
import { Pack } from "./pack";
import { Walks } from "./walks";

const display = Sofia_Sans_Condensed({ subsets: ["latin"] });
const body = Sofia_Sans({ subsets: ["latin"] });

const theme = {
  "--page-bg": "#fbfdfc",
  "--page-fg": "#123529",
  "--page-muted": "#4d675d",
  "--page-accent": "#ffd500",
  "--page-accent-fg": "#123529",
  "--page-hill": "#dfe9e4",
  "--page-line": "#c9d7d0",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const GUIDES = [
  {
    name: "Aurel Brandis",
    line: "Has walked the ridge more than two hundred times and still stops at the same rock.",
    speaks: "German, English, Romansh",
  },
  {
    name: "Noémie Vautier",
    line: "Botanist until Friday. Ask her about anything smaller than your thumb.",
    speaks: "French, English, German",
  },
  {
    name: "Halim Yıldız",
    line: "Walks last, always. Nobody has ever been behind him.",
    speaks: "Turkish, German, English",
  },
];

export default function GuidedHikesPage() {
  const next = RIDGE.dates[0];
  return (
    <ChoiceProvider>
      <div className={s.root} style={theme}>
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Serenna Guides
          </a>
          <nav aria-label="Main">
            <a href="#walks">Walks</a>
            <a href="#day">A day</a>
            <a href="#hard">How hard</a>
            <a href="#pack">Packing</a>
            <a href="#dates">Dates</a>
          </nav>
        </header>

        <main id="top">
          <section className={s.hero}>
            <h1>
              Twelve people,
              <br />
              one ridge
            </h1>
            <div className={s.next}>
              <p>
                <b>Next up: {RIDGE.name}</b>
                {next.date}, {length(RIDGE)} km, {climb(RIDGE)} m up, about {roughHours(RIDGE)}{" "}
                hours. {GROUP - next.taken} places left.
              </p>
              <a className={s.button} href="#dates">
                Hold a place
              </a>
            </div>
            <HeroLine />
          </section>

          <Walks />
          <Day />
          <Hard />

          <section className={s.guides} id="guides" aria-labelledby="guides-title">
            <h2 id="guides-title">Two of these three will be with you</h2>
            <ul>
              {GUIDES.map((g) => (
                <li key={g.name}>
                  <h3>{g.name}</h3>
                  <p>{g.line}</p>
                  <p>{g.speaks}</p>
                </li>
              ))}
            </ul>
          </section>

          <Pack />
          <Book />

          <section className={s.asked} aria-labelledby="asked-title">
            <h2 id="asked-title">Asked at the meeting point</h2>
            <dl>
              <div>
                <dt>What if it rains?</dt>
                <dd>
                  Rain is weather, we go. For thunder or snow on the ridge we do not. You hear from
                  us by six the evening before.
                </dd>
              </div>
              <div>
                <dt>Can I bring the dog?</dt>
                <dd>
                  On a lead, on the easy and middle walks. There are cows with calves up there until
                  September.
                </dd>
              </div>
              <div>
                <dt>How old do children have to be?</dt>
                <dd>
                  Six for the lake, ten for the mule road and the hut, fourteen for the ridge and
                  the passes.
                </dd>
              </div>
              <div>
                <dt>Am I insured?</dt>
                <dd>
                  We are, for what we do. For a rescue you need your own cover. Please check it
                  before you come.
                </dd>
              </div>
            </dl>
          </section>
        </main>

        <footer className={s.footer}>
          <p className={s.brand}>Serenna Guides</p>
          <address>
            The old post office
            <br />
            Serenna, 1,560 m
          </address>
          <p>
            June to September
            <br />
            Meeting point: the jetty, 7:45 for 8:00
          </p>
          <p>
            <a href="mailto:hallo@serennaguides.example">hallo@serennaguides.example</a>
          </p>
        </footer>
      </div>
    </ChoiceProvider>
  );
}
