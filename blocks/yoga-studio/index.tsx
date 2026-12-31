import { Alata, Mulish } from "next/font/google";
import type { CSSProperties } from "react";
import { Booking } from "./booking";
import { free, freeText, type Kind, kinds, lessons, MATS } from "./week";
import s from "./yoga-studio.module.css";

const display = Alata({ subsets: ["latin"], weight: "400" });
const body = Mulish({ subsets: ["latin"] });

const theme = {
  "--page-bg": "#ddd6f3",
  "--page-paper": "#ffffff",
  "--page-fg": "#07364a",
  "--page-muted": "#3f6070",
  "--page-line": "#c3b9e2",
  "--page-accent": "#0a5a78",
  "--page-accent-fg": "#ffffff",
  "--page-butter": "#fbe9a3",
  "--page-butter-deep": "#efd57a",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const next = lessons[0];

const team = [
  {
    name: "Anouk Verhaegen",
    src: "/blocks/yoga-studio/c1.webp",
    text: "Talks you through everything twice. If this is your very first class, start with her.",
  },
  {
    name: "Elio Santoro",
    src: "/blocks/yoga-studio/c2.webp",
    text: "Counts out loud, usually to eight, sometimes to eleven. Strong flow, three times a week.",
  },
  {
    name: "Mei-Lin Cho",
    src: "/blocks/yoga-studio/c4.webp",
    text: "Teaches Tuesday lunch and knows who has to be back by half past one.",
  },
];

const first = [
  [
    "Come ten minutes early",
    "The door opens a quarter of an hour before class and closes when it starts.",
  ],
  ["Wear what you sleep in", "Anything soft. You are barefoot, so socks can stay in your shoes."],
  ["Bring nothing", "Mats, blocks, blankets and water are here, washed and free to use."],
  [
    "Say what hurts",
    "If you are pregnant, injured or unsure, ask your doctor first and tell the teacher before class.",
  ],
];

const way = [
  ["From the station", "Eight minutes on foot, downhill, towards the water."],
  ["By bus", "Get off at Custom House Quay. The yard is behind the chandler."],
  ["By bike", "Nine stands in the yard, under the roof."],
  [
    "Without steps",
    "Ring at the green gate. There is a lift, and a toilet you can turn a wheelchair in.",
  ],
];

export default function YogaStudioPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <header className={s.header}>
        <a className={s.brand} href="#top">
          Loftwater
        </a>
        <nav aria-label="Main">
          <a href="#week">The week</a>
          <a href="#first">First time</a>
          <a href="#prices">Prices</a>
          <a href="#way">Getting here</a>
        </nav>
      </header>

      <main>
        <section className={s.hero}>
          <h1>Mats out at seven</h1>
          <div className={s.next}>
            <p>
              {next.day}, {next.time}
              <br />
              {next.kind} with {next.by}
            </p>
            <a href="#week">
              <span className={s.rolls} aria-hidden="true">
                {Array.from({ length: MATS }, (_, i) => i + 1).map((m) => (
                  <i key={m} data-gone={next.taken.includes(m) || undefined} />
                ))}
              </span>
              {freeText(free(next))}
            </a>
          </div>
          {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
          <img
            src="/blocks/yoga-studio/room.webp"
            alt="The studio: a wooden floor with four mats around a tray of candles, sun through the blinds"
            width={2000}
            height={1111}
          />
        </section>

        <Booking />

        <section className={s.kinds} aria-labelledby="kinds-title">
          <h2 id="kinds-title">Four kinds of class, said honestly</h2>
          <ul>
            {(Object.keys(kinds) as Kind[]).map((k) => (
              <li key={k}>
                <h3>{k}</h3>
                <p>{kinds[k].text}</p>
                <dl>
                  <div>
                    <dt>How hard</dt>
                    <dd>
                      <span role="img" aria-label={`${kinds[k].effort} of 5`}>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <i key={n} data-on={n <= kinds[k].effort || undefined} />
                        ))}
                      </span>
                    </dd>
                  </div>
                  <div>
                    <dt>How warm</dt>
                    <dd>{kinds[k].warm}&nbsp;°C</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        </section>

        <section className={s.first} id="first" aria-labelledby="first-title">
          {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
          <img
            src="/blocks/yoga-studio/blocks.webp"
            alt="Two cork blocks on a dark green mat"
            width={900}
            height={947}
            loading="lazy"
          />
          <div>
            <h2 id="first-title">First time here</h2>
            <dl>
              {first.map(([what, how]) => (
                <div key={what}>
                  <dt>{what}</dt>
                  <dd>{how}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className={s.prices} id="prices" aria-labelledby="prices-title">
          <h2 id="prices-title">Mat, blanket and tea are in the price</h2>
          <ul>
            <li>
              <strong>£12</strong>
              <h3>One class</h3>
              <p>Pay at the door, by card or cash.</p>
            </li>
            <li>
              <strong>£50</strong>
              <h3>Five classes</h3>
              <p>£10 each. Use them within three months, or lend one to a friend.</p>
            </li>
            <li>
              <strong>£64</strong>
              <h3>A whole month</h3>
              <p>As many as you like. Cheaper than single classes from the sixth on.</p>
            </li>
          </ul>
        </section>

        <section className={s.team} aria-labelledby="team-title">
          <h2 id="team-title">Three people teach</h2>
          <ul>
            {team.map((t) => (
              <li key={t.name}>
                {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
                <img
                  src={t.src}
                  alt={`Portrait of ${t.name}`}
                  width={400}
                  height={400}
                  loading="lazy"
                />
                <h3>{t.name}</h3>
                <p>{t.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className={s.way} id="way" aria-labelledby="way-title">
          <h2 id="way-title">5 Sailmaker Yard, Falmouth, above the boat shed</h2>
          <dl>
            {way.map(([what, how]) => (
              <div key={what}>
                <dt>{what}</dt>
                <dd>{how}</dd>
              </div>
            ))}
          </dl>
          <p>
            <a href="tel:+441632960236">01632 960236</a>
            <a href="mailto:mats@loftwater.example">mats@loftwater.example</a>
            <a href="#week">Take a mat</a>
          </p>
        </section>
      </main>
    </div>
  );
}
