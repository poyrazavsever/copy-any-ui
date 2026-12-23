import { Barlow_Condensed, Rye } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import s from "./barber.module.css";
import { Booking } from "./booking";
import { ChooseService } from "./choose-service";
import { Nav } from "./nav";
import { Badge, Plaque } from "./ornaments";
import { Pole } from "./pole";

const display = Rye({ subsets: ["latin"], weight: "400" });
const body = Barlow_Condensed({ subsets: ["latin"], weight: ["500", "600"] });

export const metadata = blockMetadata("pages", "barber");

const theme = {
  "--page-bg": "#efe5d1",
  "--page-fg": "#1d1613",
  "--page-muted": "#5d4c41",
  "--page-accent": "#dc9364",
  "--page-accent-fg": "#1d1613",
  "--page-panel": "#17120f",
  "--page-panel-fg": "#f3e8d3",
  "--page-panel-muted": "#c9b8a0",
  "--page-sheet": "#f6eedd",
  "--page-rust": "#944520",
  "--page-accent-light": "#f2bd93",
  "--page-pole-red": "#a92c22",
  "--page-shade": "rgba(52, 28, 12, 0.32)",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const tools = [
  {
    art: "razor",
    name: "The razor",
    where: "Chair one, by the window",
    text: "Honed every morning, stropped before every face. For shaves and clean necklines.",
    service: "shave",
    book: "Book a shave",
  },
  {
    art: "clipper",
    name: "The clipper",
    where: "Chair two, by the radio",
    text: "Eight guards and a steady wrist. For fades, crops and the first cut of a school year.",
    service: "cut",
    book: "Book a haircut",
  },
  {
    art: "scissors",
    name: "The scissors",
    where: "Chair three, at the back",
    text: "Seven inches, sharpened on the first Monday of the month. For anything worth growing.",
    service: "both",
    book: "Book cut and beard",
  },
];

const hours = [
  ["Tuesday to Thursday", "9.00 to 18.00"],
  ["Friday", "9.00 to 20.00"],
  ["Saturday", "8.00 to 16.00"],
  ["Sunday and Monday", "Closed"],
];

export default function BarberPage() {
  return (
    <div className={s.root} style={theme}>
      <Pole />
      <div className={s.sheet}>
        <header className={s.header}>
          <a className={s.logo} href="#top" aria-label="Pike & Son, back to top">
            <Badge />
          </a>
          <Nav />
        </header>

        <main id="top">
          <section className={s.hero}>
            {/* Photo: Unsplash 1592647420148-bfcc177e2117, graded */}
            {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
            <img
              className={s.chair}
              src="/pages/barber/chair.webp"
              alt="A leather barber chair in a dark wood-panelled shop hung with old paintings"
              width={1700}
              height={1629}
            />
            <div className={s.heroText}>
              <h1 className={s.tuscan}>
                <span>Hot towel.</span>
                <span>Cold steel.</span>
              </h1>
              <p>
                Haircuts, beard trims and straight razor shaves at 9 Tanner Street, Bristol. You get
                a chair, a time and nobody waiting behind you.
              </p>
              <a className={s.button} href="#booking">
                Reserve a chair
              </a>
            </div>
          </section>

          <section className={s.services} id="services" aria-labelledby="services-title">
            <Plaque id="services-title" laurel>
              Services
              <br />& prices
            </Plaque>
            <Booking />
          </section>

          <section className={s.tools} id="tools" aria-labelledby="tools-title">
            <Plaque id="tools-title" dark>
              Meet the tools
            </Plaque>
            <ul className={s.cards}>
              {tools.map((t) => (
                <li key={t.art} className={s.card}>
                  {/* Engraved from Unsplash 1630869789997, 1621607512022 and 1589876518759 */}
                  <div className={s.medal}>
                    <span
                      className={s.engraving}
                      style={{ "--art": `url(/pages/barber/${t.art}.webp)` } as CSSProperties}
                    />
                  </div>
                  <h3>{t.name}</h3>
                  <p className={s.where}>{t.where}</p>
                  <p>{t.text}</p>
                  <ChooseService service={t.service}>{t.book}</ChooseService>
                </li>
              ))}
            </ul>
          </section>

          <section className={s.rules} aria-labelledby="rules-title">
            <Plaque id="rules-title">House rules</Plaque>
            <ol className={s.tuscan}>
              <li>No queue.</li>
              <li>No small talk before ten.</li>
              <li>No charge if we nick you.</li>
            </ol>
          </section>

          <section className={s.visit} id="visit" aria-labelledby="visit-title">
            <div>
              <h2 id="visit-title" className={s.tuscan}>
                Nine Tanner Street
              </h2>
              <p>
                Look for the turning pole between the bakery and the key cutter. Bikes can come
                inside.
              </p>
              <a className={s.button} href="#booking">
                Reserve a chair
              </a>
            </div>
            <table>
              <caption>Opening hours</caption>
              <tbody>
                {hours.map(([d, h]) => (
                  <tr key={d}>
                    <th scope="row">{d}</th>
                    <td>{h}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </main>

        <footer className={s.footer}>
          <p className={s.footName}>Pike & Son, barbers</p>
          <p>
            <a href="tel:+441174960148">0117 496 0148</a>
            <a href="mailto:chair@pikeandson.example">chair@pikeandson.example</a>
          </p>
          <p>Move a booking free of charge up to two hours before.</p>
        </footer>
      </div>
    </div>
  );
}
