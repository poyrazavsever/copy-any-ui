import { Hanken_Grotesk, Hedvig_Letters_Serif } from "next/font/google";
import type { CSSProperties } from "react";
import { BasketProvider, Header } from "./basket";
import { pounds, SEAT_PRICE } from "./goods";
import { Shelf } from "./shelf";
import s from "./stationer.module.css";
import { Tray } from "./tray";
import { Workshops } from "./workshops";
import { Yours } from "./yours";

const display = Hedvig_Letters_Serif({ subsets: ["latin"], weight: "400" });
const body = Hanken_Grotesk({ subsets: ["latin"], weight: ["400", "500", "600"] });

const theme = {
  "--page-bg": "#f7fafd",
  "--page-fg": "#15204a",
  "--page-muted": "#4d5875",
  "--page-accent": "#15204a",
  "--page-accent-fg": "#ffffff",
  "--page-card": "#ffffff",
  "--page-line": "#cbd7e4",
  "--page-water": "#e4eff5",
  "--page-shade": "#0c1533",
  "--page-comb": "#ffffff",
  "--page-vermilion": "#e63e28",
  "--page-saffron": "#f7ac1e",
  "--page-turquoise": "#14a7a3",
  "--page-ultramarine": "#2a3cc4",
  "--page-navy": "#15204a",
  "--page-white": "#ffffff",
  "--page-soft-on-dark": "#b9c5ea",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const steps = [
  {
    title: "Thicken the water",
    text: "Carrageen, a red seaweed, is boiled and left overnight. The first drops test it.",
    src: "/blocks/stationer/step-1.webp",
    alt: "Six drops of ink on pale water",
  },
  {
    title: "Fill the tray",
    text: "A little ox gall in the ink makes it spread and float instead of sinking.",
    src: "/blocks/stationer/step-2.webp",
    alt: "The tray covered with drops of yellow, blue, red and white",
  },
  {
    title: "Pull the comb",
    text: "Slowly. The colours lean on each other, they never mix.",
    src: "/blocks/stationer/step-3.webp",
    alt: "The same drops combed into fine arches",
  },
  {
    title: "Lay the paper",
    text: "One sheet, brushed with alum so the ink holds. It takes everything with it.",
    src: "/blocks/stationer/step-4.webp",
    alt: "A sheet lifted from the water with the pattern on it",
  },
];

export default function StationerPage() {
  return (
    <BasketProvider>
      <div className={s.root} style={theme} id="top">
        <Header />
        <main>
          <section className={s.hero}>
            <div className={s.heroText}>
              <h1>Every cover is made once</h1>
              <p>
                Tap the tray to drop ink, hold for more, drag to pull it. Then lay the paper and it
                becomes a notebook.
              </p>
            </div>
            <Tray />
          </section>

          <section className={s.notebooks} id="notebooks" aria-labelledby="notebooks-title">
            <h2 id="notebooks-title">Six papers we make every week</h2>
            <Shelf />
          </section>

          <section className={s.making} id="making" aria-labelledby="making-title">
            <h2 id="making-title">One tray, one sheet, four steps</h2>
            <ol>
              {steps.map((step) => (
                <li key={step.title}>
                  {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
                  <img src={step.src} alt={step.alt} width={800} height={1000} loading="lazy" />
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </li>
              ))}
            </ol>
          </section>

          <section id="yours" aria-labelledby="yours-title">
            <Yours />
          </section>

          <section className={s.workshops} id="workshops" aria-labelledby="workshops-title">
            <div className={s.workshopText}>
              <h2 id="workshops-title">Come and spoil some clean water</h2>
              <p>
                Three hours, six people, one long tray. You go home with four sheets of your own and
                blue fingers. {pounds(SEAT_PRICE)} each, aprons are ours.
              </p>
            </div>
            <Workshops />
          </section>

          <section className={s.visit} id="visit" aria-labelledby="visit-title">
            <svg
              viewBox="0 0 720 560"
              role="img"
              aria-label="Map: the shop is on Ferry Steps, between Rope Street and the river, two minutes from the footbridge"
            >
              <defs>
                <clipPath id="river">
                  <path d="M-10 372C120 330 196 404 318 398S500 300 730 330V452C540 418 452 512 316 520S120 452-10 494Z" />
                </clipPath>
              </defs>
              <rect className={s.land} width="720" height="560" />
              <g className={s.streets}>
                <path d="M-10 236C160 200 300 262 440 236S620 176 730 190" />
                <path d="M-10 92C180 80 380 126 730 60" />
                <path d="M146-10C160 120 172 260 190 384M560-10C548 90 552 210 566 322M356-10C352 80 362 180 364 250L372 392" />
                <path d="M364 250C356 170 420 110 452 100M190 500C196 530 200 550 204 580M470 456C476 500 480 540 486 580" />
              </g>
              <image
                href="/blocks/stationer/tray.webp"
                x="-90"
                y="236"
                width="900"
                height="562"
                preserveAspectRatio="xMidYMid slice"
                clipPath="url(#river)"
              />
              <path className={s.bridge} d="M466 322 476 482" />
              <circle className={s.pin} cx="256" cy="338" r="13" />
              <g className={s.mapNames}>
                <text x="280" y="347">
                  Slow Tray
                </text>
                <text x="26" y="212">
                  Rope Street
                </text>
                <text x="502" y="500">
                  Footbridge
                </text>
              </g>
            </svg>
            <div>
              <h2 id="visit-title">The one with ink on the doorstep</h2>
              <address>
                9 Ferry Steps
                <br />
                Bristol
              </address>
              <dl>
                <div>
                  <dt>Tuesday to Friday</dt>
                  <dd>10.00 to 18.00</dd>
                </div>
                <div>
                  <dt>Saturday, after the workshop</dt>
                  <dd>13.30 to 17.00</dd>
                </div>
                <div>
                  <dt>Sunday and Monday</dt>
                  <dd>Drying</dd>
                </div>
              </dl>
            </div>
          </section>
        </main>

        <footer className={s.footer}>
          <p className={s.wordmark} aria-hidden="true">
            Slow Tray
          </p>
          <div>
            <p>
              <a href="mailto:hello@slowtray.example">hello@slowtray.example</a>
              <a href="tel:+441174960182">0117 496 0182</a>
            </p>
            <p>Post goes out on Tuesdays and Fridays. Free from £40.</p>
            <a href="#top">Back to the tray</a>
          </div>
        </footer>
      </div>
    </BasketProvider>
  );
}
