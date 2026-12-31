import { Anybody, Hanken_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./creative-agency.module.css";
import { Brief, Crossing, Prices, Services } from "./crossing";

const display = Anybody({ subsets: ["latin"], axes: ["wdth"] });
const body = Hanken_Grotesk({ subsets: ["latin"] });

const theme = {
  "--page-bg": "#fbf8f4",
  "--page-fg": "#150b4f",
  "--page-muted": "#544c80",
  "--page-quiet": "#8a83ab",
  "--page-line": "#d8d2df",
  "--page-blue": "#2a16dc",
  "--page-blue-fg": "#fbf8f4",
  "--page-blue-muted": "#cfcaff",
  "--page-accent": "#f05a0a",
  "--page-accent-fg": "#150b4f",
  "--page-night": "#1a0b78",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

/* From dark ink to light ink, by how bright the photo is. */
const inks = [
  { id: "haldo-tangerine", dark: [26, 11, 120], light: [255, 112, 36] },
  { id: "haldo-violet", dark: [26, 11, 120], light: [142, 130, 255] },
].map(({ id, dark, light }) => ({
  id,
  values: `${dark
    .map((from, i) => {
      const span = (light[i] - from) / 255;
      const mix = [0.3, 0.59, 0.11].map((part) => (part * span).toFixed(4));
      return `${mix.join(" ")} 0 ${(from / 255).toFixed(4)}`;
    })
    .join(" ")} 0 0 0 1 0`,
}));

const projects = [
  {
    name: "Merrow",
    kind: "Coats, since last winter",
    src: "/blocks/creative-agency/coat.webp",
    alt: "The shoulder of a wool coat on a dark hanger",
    problem: "In a photo, good wool looks like cheap wool.",
    made: "One picture per coat, so close that you see the thread. The label names the weaver.",
    changed: "People ask about the size now, and no longer why it costs more.",
  },
  {
    name: "Nordsal",
    kind: "A concert hall",
    src: "/blocks/creative-agency/stage.webp",
    alt: "An empty concert stage with drums between tall panels of light",
    problem: "Three programmes, three designs, and nobody knew what was on.",
    made: "One poster a month with every date on it, in type you can read from the tram.",
    changed: "The hall prints one thing instead of three. Two posters were stolen in May.",
  },
  {
    name: "Tonwerk",
    kind: "Loudspeakers",
    src: "/blocks/creative-agency/speaker.webp",
    alt: "A wooden loudspeaker with two round cones",
    problem: "The manual had 64 pages. The speaker has one button.",
    made: "A single sheet with four drawings and eleven words.",
    changed: "It fits under the speaker, which is where people keep it.",
  },
];

const work = [
  {
    time: "Two weeks",
    what: "to understand",
    text: "We talk to you, to your customers and to the person who answers the phone. Then we write the problem in one sentence.",
  },
  {
    time: "Five weeks",
    what: "to make",
    text: "You see something every Friday. It may be ugly in the first week, and it is never a surprise in the last.",
  },
  {
    time: "One day",
    what: "to let go",
    text: "We hand over the files, the rights and the passwords. You do not need us to change a comma.",
  },
];

const jobs = [
  {
    name: "Designer who writes",
    terms: "4 days, from March",
    text: "You can set a page and you can cut its text in half. Send us three pages and what you left out.",
  },
  {
    name: "Photographer, freelance",
    terms: "About 30 days a year",
    text: "Things more than people, daylight more than flash. Send ten pictures, not a hundred.",
  },
];

export default function CreativeAgencyPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <svg className={s.hidden} aria-hidden="true">
        {inks.map((x) => (
          <filter key={x.id} id={x.id} colorInterpolationFilters="sRGB">
            <feColorMatrix values={x.values} />
          </filter>
        ))}
      </svg>
      <header className={s.header}>
        <a className={s.brand} href="#top">
          Haldo
        </a>
        <nav aria-label="Page">
          <a href="#work">Work</a>
          <a href="#people">People</a>
          <a href="#prices">Prices</a>
          <a href="#brief">Send a brief</a>
        </nav>
      </header>

      <main>
        <section className={s.hero}>
          <Crossing />
          <div className={s.heroText}>
            <h1>We make things clear</h1>
            <p>
              A small agency in Bristol for names, websites, photos and everything that comes in the
              box.
            </p>
          </div>
        </section>

        <section className={s.serviceBox} aria-label="What we do">
          <Services />
        </section>

        <section className={s.work} id="work" aria-labelledby="work-title">
          <h2 id="work-title" className={s.hidden}>
            Three projects
          </h2>
          {projects.map((p) => (
            <article key={p.name}>
              <div className={s.photo}>
                {/* biome-ignore lint/performance/noImgElement: plain local webp */}
                <img src={p.src} alt={p.alt} loading="lazy" />
              </div>
              <h3>{p.name}</h3>
              <dl>
                <div>
                  <dt>{p.kind}</dt>
                  <dd>{p.problem}</dd>
                </div>
                <div>
                  <dt>What we made</dt>
                  <dd>{p.made}</dd>
                </div>
                <div>
                  <dt>What changed</dt>
                  <dd>{p.changed}</dd>
                </div>
              </dl>
            </article>
          ))}
        </section>

        <section className={s.how} aria-labelledby="how-title">
          <h2 id="how-title" className={s.hidden}>
            How we work
          </h2>
          <ol>
            {work.map((w) => (
              <li key={w.time}>
                <h3>
                  {w.time} <span>{w.what}</span>
                </h3>
                <p>{w.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={s.people} id="people" aria-labelledby="people-title">
          <h2 id="people-title">You talk to these two. Nobody in between.</h2>
          <figure>
            <div className={s.photo}>
              {/* biome-ignore lint/performance/noImgElement: plain local webp */}
              <img
                src="/blocks/creative-agency/face.webp"
                alt="Ottilie Brandt, short dark hair, black roll neck"
                loading="lazy"
              />
            </div>
            <figcaption>
              <b>Ottilie Brandt</b>
              Words and names. Reads everything aloud, also in trains.
              <a href="mailto:ottilie@haldo.example">ottilie@haldo.example</a>
            </figcaption>
          </figure>
          <figure>
            <div className={s.photo}>
              {/* biome-ignore lint/performance/noImgElement: plain local webp */}
              <img
                src="/blocks/creative-agency/calm.webp"
                alt="Jae Seong, eyes closed, black roll neck"
                loading="lazy"
              />
            </div>
            <figcaption>
              <b>Jae Seong</b>
              Pictures and rooms. Looks at a thing for a day before the first photo.
              <a href="mailto:jae@haldo.example">jae@haldo.example</a>
            </figcaption>
          </figure>
        </section>

        <section className={s.priceBox} id="prices" aria-labelledby="prices-title">
          <div>
            <h2 id="prices-title">Prices start here</h2>
            <p>Without VAT. You get a fixed sum after the first two weeks, and it stays fixed.</p>
          </div>
          <Prices />
        </section>

        <section className={s.jobs} aria-labelledby="jobs-title">
          <h2 id="jobs-title">Two empty chairs</h2>
          <div>
            {jobs.map((j) => (
              <details key={j.name}>
                <summary>
                  <b>{j.name}</b>
                  <span>{j.terms}</span>
                </summary>
                <p>
                  {j.text} <a href="mailto:chairs@haldo.example">chairs@haldo.example</a>
                </p>
              </details>
            ))}
          </div>
        </section>

        <section className={s.briefBox} id="brief" aria-labelledby="brief-title">
          <div>
            <h2 id="brief-title">Tell us what nobody gets</h2>
            <address>
              Haldo, 27 Glasshouse Steps, Bristol
              <br />
              <a href="tel:+441632960392">01632 960392</a>
              <br />
              <a href="mailto:hello@haldo.example">hello@haldo.example</a>
            </address>
          </div>
          <Brief />
        </section>
      </main>
    </div>
  );
}
