import { Instrument_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { BagButton, ShopRoot } from "./bag";
import s from "./headphone-launch.module.css";
import { Hero } from "./hero";
import { LightButton, Parts } from "./parts";
import { LIGHT, ONE, QUIET, STREET } from "./shop";

const sans = Instrument_Sans({ subsets: ["latin"] });

const theme = {
  "--page-day": "#ffe27d",
  "--page-dark": "#10173d",
  "--page-dusk": "#a8476a",
  "--page-photo": "#fdc700",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

// Hours on a scale of 48, from Monday 8.00 to Wednesday 8.00.
const bars = [
  { what: "Silence off", hours: 42, end: "Wednesday, 2.00" },
  { what: "Silence on", hours: 30, end: "Tuesday, 14.00" },
  { what: "Silence on, two years later", hours: 25, end: "Tuesday, 9.00" },
  { what: "Ten minutes at the plug", hours: 4, end: "Monday, 12.00" },
];

const compare = [
  ["Turns the street down by", `${STREET - QUIET} dB`, "22 dB"],
  ["Battery, silence on", "30 hours", "40 hours"],
  ["Weight", "268 g", "190 g"],
  ["Folds up", "No", "Yes"],
  ["Parts you can change", "Five", "Two"],
  ["Cable for the plane", "In the box", "£9"],
  ["Price", `£${ONE}`, `£${LIGHT}`],
];

const measures = [
  ["268 g", "with the battery in"],
  ["20.5 cm", "tall, band pushed in"],
  ["3.4 cm", "more on each side, pulled out"],
  ["40 mm", "drivers, one a side"],
  ["1.5 h", "from empty to full"],
  ["10 m", "from your phone, through one wall"],
];

const questions = [
  [
    "Does silence mean silence?",
    "No. At 38 dB you still hear a voice next to you, very small. Engines and trams go best, sudden sounds go worst.",
  ],
  [
    "Can I use them with a cable?",
    "Yes, with the one in the box. With an empty battery they still play, but the street stays as loud as it is.",
  ],
  [
    "Do they work with two things at once?",
    "Yes. Laptop and phone stay connected together, and the phone wins when it rings.",
  ],
  [
    "Is there an app?",
    "There is one for updates. You never need it: the left cap turns, and that is the whole control.",
  ],
];

export default function HeadphoneLaunchPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <ShopRoot>
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Hollo
          </a>
          <nav aria-label="Main">
            <a href="#battery">Battery</a>
            <a href="#parts">Parts</a>
            <a href="#compare">Compare</a>
          </nav>
          <BagButton />
        </header>

        <main>
          <Hero />

          <section className={s.box} aria-labelledby="box-title">
            <h2 id="box-title">In the box</h2>
            <p>
              One pair of headphones. A soft case that fits a coat pocket, if it is a big coat. A
              short cable to charge, a long one for the plane. A second pair of cushions.
            </p>
          </section>

          <section className={s.battery} id="battery" aria-labelledby="battery-title">
            <h2 id="battery-title">Put them on Monday at eight. This is when they stop.</h2>
            <div className={s.hours}>
              <div className={s.nights} aria-hidden="true">
                <span>Mon 8.00</span>
                <span>Tue 8.00</span>
              </div>
              <ul>
                {bars.map((b) => (
                  <li key={b.what} style={{ "--share": b.hours / 48 } as CSSProperties}>
                    <strong>{b.hours} h</strong>
                    <span>{b.what}</span>
                    <em>{b.end}</em>
                  </li>
                ))}
              </ul>
            </div>
            <p>
              Music at half volume, without a pause, at 20 °C. The stripes are the nights. Cold
              weather takes a few hours off.
            </p>
          </section>

          <Parts />

          <section className={s.compare} id="compare" aria-labelledby="compare-title">
            <div>
              <h2 id="compare-title">Or take the Light</h2>
              <table>
                <thead>
                  <tr>
                    <td />
                    <th scope="col">One</th>
                    <th scope="col">Light</th>
                  </tr>
                </thead>
                <tbody>
                  {compare.map(([what, one, light]) => (
                    <tr key={what}>
                      <th scope="row">{what}</th>
                      <td>{one}</td>
                      <td>{light}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <LightButton />
            </div>
            {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
            <img
              src="/blocks/headphone-launch/light.webp"
              alt="Hollo Light, a small black pair of headphones lying on yellow"
              width={1000}
              height={720}
              loading="lazy"
            />
          </section>

          <section className={s.measures} aria-labelledby="measures-title">
            <h2 id="measures-title">Measured, not promised</h2>
            <dl>
              {measures.map(([n, what]) => (
                <div key={what}>
                  <dt>{what}</dt>
                  <dd>{n}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className={s.after} aria-labelledby="after-title">
            <div>
              <h2 id="after-title">Two days to you, sixty to think</h2>
              <p>
                Free delivery in the UK from £50, £4 below that. Order before two and it leaves the
                same day.
              </p>
              <p>
                Send them back within sixty days, used, without a reason. We pay the post and return
                all of it.
              </p>
            </div>
            <div className={s.questions}>
              {questions.map(([q, a], i) => (
                <details key={q} name="hollo-questions" open={i === 0}>
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </section>
        </main>

        <footer className={s.footer}>
          <p>Hollo, 21 Bellmaker Street, Sheffield</p>
          <a href="mailto:ears@hollo.example">ears@hollo.example</a>
          <a href="#top">Back to the slider</a>
        </footer>
      </ShopRoot>
    </div>
  );
}
