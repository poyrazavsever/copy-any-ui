import type { Metadata } from "next";
import { Albert_Sans, Newsreader } from "next/font/google";
import type { CSSProperties } from "react";
import { BookingProvider, BookLink, Valve } from "./booking";
import { services, steps } from "./data";
import { Jobs } from "./jobs";
import { Header } from "./nav";
import { Pipe } from "./pipe";
import s from "./plumber.module.css";

/*
 * Every tool, tap and fitting is our own render, lit from the same window.
 * Job photos, Unsplash: photo-1760749124145-8ceea3f541b5, photo-1564518823660-8dc28fa58f21,
 * photo-1697047925927-7a686c7de27e, photo-1769356814886-abdadde25ea7, photo-1771682390082-eb3f9821efd7.
 */

const display = Newsreader({ subsets: ["latin"], weight: ["400", "500"] });
const body = Albert_Sans({ subsets: ["latin"] });

export const metadata: Metadata = { title: "Ferrow · Landing pages" };

const theme = {
  "--page-bg": "#efebe1",
  "--page-fg": "#16282a",
  "--page-muted": "#4b5c5a",
  "--page-accent": "#97491c",
  "--page-accent-fg": "#fff8ef",
  "--page-copper": "#d58a5c",
  "--page-dark": "#17352f",
  "--page-dark-fg": "#f1ede2",
  "--page-dark-muted": "#b9c8c0",
  "--page-tile": "#e2ddd0",
  "--page-sage": "#6d8a80",
  "--page-water": "#4fa3a0",
  "--page-water-light": "#a9dcd4",
  "--page-paper": "#f8f6ef",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

/** The bench in the hero: left and width in % of the board, top in % of its height, and where it slides in from. */
const bench: [
  name: string,
  left: number,
  top: number,
  width: number,
  w: number,
  h: number,
  dx: number,
  dy: number,
  turn: number,
][] = [
  ["wrench", -2.5, 6, 22.5, 340, 1020, -60, 90, -9],
  ["spanner", 14, 9, 21.5, 330, 898, -30, -110, 8],
  ["nut", 32.5, 1, 13, 230, 230, 40, -80, 40],
  ["ring", 45, 3.5, 7.6, 160, 160, 10, -120, 0],
  ["gauge", 30, 18, 22.5, 400, 426, -90, 30, -24],
  ["valve", 31, 45.5, 21, 380, 405, -60, 80, 18],
  ["cross", 32, 73, 19.5, 360, 360, 30, 130, -30],
  ["thinpipe", 47.5, 1, 18.5, 260, 567, 70, -90, 12],
  ["ring", 50, 54, 7.6, 160, 160, 60, 40, 0],
  ["nut", 49.5, 66, 11, 230, 230, 90, 90, -60],
  ["bigpipe", 59, 0.5, 26.5, 340, 942, 60, 110, 5],
  ["cloth", 74.5, 1, 26, 400, 745, 130, -40, -6],
  ["coupling", 77.5, 64, 21.5, 380, 203, 130, 60, 14],
  ["elbow", 79.5, 77, 22, 620, 581, 110, 110, 30],
];

export default function PlumberPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <BookingProvider>
        <Header />
        <main>
          <section className={s.sky}>
            <div className={s.hero}>
              <div>
                <h1>Water where you want it, and nowhere else</h1>
                <p>
                  Plumbers for the hills and terraces of Bristol. Small leaks, whole bathrooms and
                  boilers that sulk.
                </p>
                <div className={s.actions}>
                  <BookLink className={s.copper}>Book a visit</BookLink>
                  <a className={s.ghost} href="#services">
                    See prices
                  </a>
                </div>
              </div>
              <div
                className={s.knoll}
                role="img"
                aria-label="Wrenches, copper pipes, brass fittings and a pressure gauge laid out in neat rows"
              >
                {bench.map(([name, left, top, width, w, h, dx, dy, turn], i) => (
                  // biome-ignore lint/performance/noImgElement: small transparent renders
                  <img
                    key={`${name}${left}`}
                    src={`/pages/plumber/${name}.webp`}
                    alt=""
                    width={w}
                    height={h}
                    style={
                      {
                        left: `${left}%`,
                        top: `${top}%`,
                        width: `${width}%`,
                        "--dx": `${dx}px`,
                        "--dy": `${dy}px`,
                        "--turn": `${turn}deg`,
                        animationDelay: `${120 + i * 45}ms`,
                      } as CSSProperties
                    }
                  />
                ))}
              </div>
            </div>
          </section>

          <div className={s.main}>
            <Pipe />
            <section
              id="services"
              className={s.section}
              data-pipe="start"
              aria-labelledby="services-title"
            >
              <h2 id="services-title">What we get called for</h2>
              <ul className={s.services}>
                {services.map((x) => (
                  <li key={x.id}>
                    <BookLink job={x.id} label={`Book: ${x.name}, ${x.price}`}>
                      <span>
                        {/* biome-ignore lint/performance/noImgElement: small transparent renders */}
                        <img
                          src={`/pages/plumber/${x.id}.webp`}
                          alt=""
                          loading="lazy"
                          width={640}
                          height={600}
                        />
                      </span>
                      <h3>{x.name}</h3>
                      <p>{x.text}</p>
                      <strong>{x.price}</strong>
                    </BookLink>
                  </li>
                ))}
              </ul>
            </section>

            <section id="jobs" className={s.dark} data-pipe="jobs" aria-labelledby="jobs-title">
              <div>
                <h2 id="jobs-title">Lately</h2>
                <p>Real streets, real walls. Ask us and we will tell you what each one cost.</p>
              </div>
              <Jobs />
            </section>

            <section id="steps" className={`${s.section} ${s.how}`} aria-labelledby="steps-title">
              <h2 id="steps-title">How a visit goes</h2>
              <div className={s.line} data-pipe="line" />
              <ol>
                {steps.map((x) => (
                  <li key={x.name} data-pipe="step">
                    <h3>{x.name}</h3>
                    <p>{x.text}</p>
                  </li>
                ))}
              </ol>
            </section>

            <section id="about" className={s.about} data-pipe="about" aria-labelledby="about-title">
              <div>
                <h2 id="about-title">Three vans and one set of standards</h2>
                <p>
                  Ferrow is Ines, Tom and Wilf. We learned from the same foreman, who made us polish
                  every joint before he would look at it. We still do.
                </p>
                <p>We draw the pipes before we cut the floor, and we leave you the drawing.</p>
              </div>
              <div className={s.flatlay} aria-hidden="true">
                <svg viewBox="0 0 520 380" aria-hidden="true">
                  <rect width="520" height="380" />
                  <path d="M40 40H480V340H40ZM52 52H468V328H52ZM300 52V180M300 236V328M300 180H312V52M300 236H312V328" />
                  <path d="M72 72H252V148H72ZM84 84H226Q240 84 240 110Q240 136 226 136H84Z M360 66H440V112H360Z M400 90m-22 0a22 14 0 1 0 44 0a22 14 0 1 0 -44 0 M76 236H122V318H76Z M99 292m-17 0a17 20 0 1 0 34 0a17 20 0 1 0 -34 0 M312 180A56 56 0 0 1 312 236" />
                  <path className={s.run} d="M236 110H276V206H99V236M276 206V290H424V112" />
                </svg>
                {/* biome-ignore lint/performance/noImgElement: transparent render */}
                <img
                  className={s.rag}
                  src="/pages/plumber/cloth.webp"
                  alt=""
                  width={400}
                  height={745}
                  loading="lazy"
                />
                {/* biome-ignore lint/performance/noImgElement: transparent render */}
                <img
                  className={s.big}
                  src="/pages/plumber/wrench.webp"
                  alt=""
                  width={340}
                  height={1020}
                  loading="lazy"
                />
              </div>
            </section>

            <section id="book" className={`${s.section} ${s.book}`} aria-labelledby="book-title">
              <h2 id="book-title">Turn the valve to book</h2>
              <Valve />
            </section>
          </div>
        </main>
      </BookingProvider>

      <footer className={s.footer}>
        <a href="#top" className={s.logo} aria-label="Ferrow Plumbing, back to top">
          Ferrow
        </a>
        <p>
          Unit 4, Feeder Yard
          <br />
          Bristol BS2 0TX
        </p>
        <p>
          Monday to Saturday, 8 to 6
          <br />
          Burst pipes at any hour
        </p>
        <p>
          <a href="tel:+441175550139">0117 555 0139</a>
          <br />
          <a href="mailto:hello@ferrow.example">hello@ferrow.example</a>
        </p>
      </footer>
    </div>
  );
}
