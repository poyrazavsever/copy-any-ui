import { Jost } from "next/font/google";
import type { CSSProperties } from "react";
import { Budget } from "./budget";
import s from "./interior-studio.module.css";
import { Samples } from "./samples";
import { Slider } from "./slider";

const face = Jost({ subsets: ["latin"], weight: ["200", "300", "400", "500"] });

const theme = {
  "--page-bg": "#f0eee9",
  "--page-fg": "#2b211b",
  "--page-muted": "#655a52",
  "--page-accent": "#4f6350",
  "--page-accent-fg": "#ffffff",
  "--page-sheet": "#faf9f6",
  "--page-line": "#cbc5bb",
  "--page-green-pale": "#ccd5c8",
  "--font-display": face.style.fontFamily,
  "--font-body": face.style.fontFamily,
} as CSSProperties;

const STEPS = [
  { week: 1, name: "We visit", text: "An hour in the room and a long list of what annoys you." },
  { week: 4, name: "We draw", text: "One plan, one view, three materials and a fixed price." },
  { week: 10, name: "We order", text: "Makers, cloth and stone. You get one page on Fridays." },
  { week: 14, name: "We finish", text: "Ten days on site at most, and we sweep up ourselves." },
];

export default function InteriorStudioPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <header className={s.header}>
        <a href="#top">Interior design, Velderhaven</a>
        <nav aria-label="Main">
          <a href="#projects">Projects</a>
          <a href="#costs">Costs</a>
          <a href="#visit">Visit</a>
        </nav>
      </header>
      <main>
        <section className={s.hero}>
          <h1>
            <span className={s.hidden}>Norrey, rooms you live in</span>
            <span className={s.nor} aria-hidden="true">
              NOR
            </span>
            <span className={s.rey} aria-hidden="true">
              REY
            </span>
          </h1>
          {/* biome-ignore lint/performance/noImgElement: plain local webp */}
          <img
            className={s.tall}
            src="/blocks/interior-studio/armchair.webp"
            alt="Yellow armchair beside a slim brass lamp and a side table with a branch in a vase"
          />
          {/* biome-ignore lint/performance/noImgElement: plain local webp */}
          <img
            className={s.small}
            src="/blocks/interior-studio/bedroom.webp"
            alt="Bedroom with a white bed, two orange stools and an orange painting"
          />
          <div className={s.intro}>
            <p>Rooms you live in. We draw them, order them and hang the last lamp.</p>
            <a href="#visit" className={s.button}>
              Ask for a visit
            </a>
          </div>
        </section>

        <Slider />

        <section className={s.projects} id="projects" aria-labelledby="projects-title">
          <h2 id="projects-title">Three we finished</h2>
          <figure className={s.wide}>
            {/* biome-ignore lint/performance/noImgElement: plain local webp */}
            <img
              src="/blocks/interior-studio/long-window.webp"
              alt="Living room under a long, low window, with a grey sofa and two leather cubes"
              loading="lazy"
            />
            <figcaption>
              <b>The long window</b> 46 square metres. The window was there; we moved the sofa under
              it.
            </figcaption>
          </figure>
          <figure className={s.kitchen}>
            {/* biome-ignore lint/performance/noImgElement: plain local webp */}
            <img
              src="/blocks/interior-studio/kitchen.webp"
              alt="White and oak kitchen with an island, four wooden stools and three black lamps"
              loading="lazy"
            />
            <figcaption>
              <b>Four stools</b> 28 square metres. The table went, the island became the table.
            </figcaption>
          </figure>
          <figure className={s.stairs}>
            {/* biome-ignore lint/performance/noImgElement: plain local webp */}
            <img
              src="/blocks/interior-studio/stairs.webp"
              alt="Open wooden stairs with a black rail and a row of round wooden lamps"
              loading="lazy"
            />
            <figcaption>
              <b>Up in the light</b> 12 square metres. Lamps hung low enough to change from a step.
            </figcaption>
          </figure>
        </section>

        <Samples />

        <section className={s.steps} aria-labelledby="steps-title">
          <h2 id="steps-title">Fourteen weeks, usually</h2>
          <ol>
            {STEPS.map((step) => (
              <li key={step.name}>
                <p className={s.week}>
                  <span>week </span>
                  {step.week}
                </p>
                <h3>{step.name}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <Budget />
      </main>
      <footer className={s.footer}>
        <p>Norrey, Sluiskade 3, Velderhaven</p>
        <a href="mailto:studio@norrey.example">studio@norrey.example</a>
        <a href="#top">Back to the top</a>
      </footer>
    </div>
  );
}
