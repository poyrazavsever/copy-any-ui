import { Radio_Canada_Big } from "next/font/google";
import type { CSSProperties } from "react";
import { Builder } from "./builder";
import { Tickets } from "./tickets";
import s from "./two-day-conference.module.css";

const sans = Radio_Canada_Big({ subsets: ["latin", "latin-ext"] });

const theme = {
  "--page-bg": "#f5f5f2",
  "--page-fg": "#14161c",
  "--page-muted": "#50545f",
  "--page-line": "#d3d5d6",
  "--page-accent": "#ff4a26",
  "--page-accent-deep": "#bf2700",
  "--page-second": "#b9daf4",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

const speakers = {
  thu: [
    [
      "Ruben Castellanos",
      "/blocks/two-day-conference/a1.webp",
      "Repairs chairs. Shows the one that came back four times.",
    ],
    [
      "Saoirse Quill",
      "/blocks/two-day-conference/a2.webp",
      "Took features out for a year and counted who wrote in.",
    ],
    [
      "Haru Nishida",
      "/blocks/two-day-conference/b1.webp",
      "Draws letters for signs you pass at ninety.",
    ],
    [
      "Thandeka Mbele",
      "/blocks/two-day-conference/a3.webp",
      "Makes hospital maps that work while you run.",
    ],
    [
      "Yassin Benali",
      "/blocks/two-day-conference/a4.webp",
      "Builds lift panels. Every press has to mean something.",
    ],
    [
      "Klara Lindqvist",
      "/blocks/two-day-conference/c1.webp",
      "Wrote a tent manual that people read to the end.",
    ],
  ],
  fri: [
    [
      "Luca Ferrante",
      "/blocks/two-day-conference/b3.webp",
      "Runs a program from his student days, still every morning.",
    ],
    ["Linh Dao", "/blocks/two-day-conference/c4.webp", "Mixes house paint by eye and explains how."],
    [
      "Pieter Hoekstra",
      "/blocks/two-day-conference/c3.webp",
      "Has drawn small boats for forty years, in pencil.",
    ],
    [
      "Samuel Adeyemi",
      "/blocks/two-day-conference/p2.webp",
      "Redesigned a control room after ten nights in it.",
    ],
    [
      "Emre Tunalı",
      "/blocks/two-day-conference/c2.webp",
      "Shows his worst first versions, on purpose.",
    ],
    [
      "Joaquín Reis",
      "/blocks/two-day-conference/p3.webp",
      "Looks after a museum store and says what to throw away.",
    ],
  ],
};

const conduct = [
  "Be kind, also when you disagree.",
  "Ask before you take a picture of somebody.",
  "No means no, the first time.",
  "Tell anyone in a red shirt if something is wrong. We listen, and we act the same day.",
];

export default function TwoDayConferencePage() {
  return (
    <div className={s.root} style={theme} id="top">
      <main>
        <section className={s.hero}>
          <h1 className={s.title}>
            <span>Two days</span> <span>in June</span>
          </h1>
          <div className={s.half}>
            <a className={s.brand} href="#top">
              Mendable
            </a>
            <p className={s.number}>26</p>
            <p className={s.line}>
              <strong>Thursday</strong>
              Gasworks Hall, Corrimoor. Talks about things that last, and how to make them.
            </p>
          </div>
          <div className={s.half}>
            <nav aria-label="Main">
              <a href="#talks">Talks</a>
              <a href="#hall">The hall</a>
              <a href="#tickets">Tickets</a>
            </nav>
            <p className={s.number}>27</p>
            <p className={s.line}>
              <strong>Friday</strong>
              One day £140, both £240.
              <a className={s.solid} href="#tickets">
                Get a ticket
              </a>
            </p>
          </div>
        </section>

        <Builder />

        <section className={s.speakers} aria-labelledby="speakers-title">
          <h2 id="speakers-title">Twelve people, one talk each</h2>
          {(["thu", "fri"] as const).map((d) => (
            <ul key={d} data-day={d} aria-label={d === "thu" ? "Thursday" : "Friday"}>
              {speakers[d].map(([name, src, text]) => (
                <li key={name}>
                  {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
                  <img
                    src={src}
                    alt={`Portrait of ${name}`}
                    width={400}
                    height={400}
                    loading="lazy"
                  />
                  <h3>{name}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ul>
          ))}
        </section>

        <section className={s.shops} aria-labelledby="shops-title">
          <h2 id="shops-title">Two workshops, for people with hands</h2>
          <div>
            <h3>Draw your street</h3>
            <p>
              Thursday, 14.00 to 15.30. Thandeka gives you paper and one pen. You leave with a map a
              stranger can use.
            </p>
          </div>
          <div>
            <h3>Open a toaster</h3>
            <p>
              Friday, 10.45 to 12.15. Unplugged ones, from the tip. Luca shows where they break and
              why nobody can get in.
            </p>
          </div>
          <p>Both are part of your ticket. Twenty places each, first come, first seated.</p>
        </section>

        <section className={s.hall} id="hall" aria-labelledby="hall-title">
          {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
          <img
            src="/blocks/two-day-conference/stage.webp"
            alt="The stage with tall lit screens and a drum kit, seen from the dark hall"
            width={560}
            height={560}
            loading="lazy"
          />
          <div>
            <h2 id="hall-title">Gasworks Hall holds 300. We sell 220.</h2>
            <dl>
              <div>
                <dt>Food</dt>
                <dd>
                  Lunch, coffee and cake are in the price. Everything is vegetarian, half of it
                  vegan. Tell us about allergies when you book and the kitchen writes back.
                </dd>
              </div>
              <div>
                <dt>Access</dt>
                <dd>
                  No steps from street to seat. Live captions in both rooms, a hearing loop in the
                  big one, a quiet room upstairs with a lift. Helpers come free.
                </dd>
              </div>
              <div>
                <dt>Children</dt>
                <dd>Under twelve they come free, with you. There is a room to run in.</dd>
              </div>
            </dl>
          </div>
        </section>

        <section className={s.buy} id="tickets" aria-labelledby="tickets-title">
          <h2 id="tickets-title">Tickets</h2>
          <Tickets />
        </section>

        <section className={s.conduct} aria-labelledby="conduct-title">
          <h2 id="conduct-title">How we treat each other</h2>
          <ul>
            {conduct.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>

        <section className={s.way} aria-labelledby="way-title">
          <h2 id="way-title">Getting to Corrimoor</h2>
          <dl>
            <div>
              <dt>Train</dt>
              <dd>
                Every half hour, last one back at 23.12. The hall is the round building you see from
                platform 2.
              </dd>
            </div>
            <div>
              <dt>Bed</dt>
              <dd>
                We keep forty rooms at the Tern Hotel until 1 June. Say Mendable when you call.
              </dd>
            </div>
            <div>
              <dt>Write</dt>
              <dd>
                <a href="mailto:hello@mendable.example">hello@mendable.example</a>
                <a href="tel:+441632960529">01632 960529</a>
              </dd>
            </div>
          </dl>
        </section>
      </main>
    </div>
  );
}
