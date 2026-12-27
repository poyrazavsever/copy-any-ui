import { Mona_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { Classes } from "./classes";
import { Firing } from "./firing";
import { GlazeList } from "./glaze-list";
import { Hero } from "./hero";
import s from "./pottery-studio.module.css";
import { Prices } from "./prices";
import { Shelves } from "./shelves";
import { StudioProvider } from "./studio";

// Mona Sans goes from normal to wide; the headlines use the wide end.
const font = Mona_Sans({ subsets: ["latin"], axes: ["wdth"] });

const theme = {
  "--page-bg": "#c9d4de",
  "--page-light": "#e6ebf0",
  "--page-paper": "#f5f7f9",
  "--page-fg": "#182430",
  "--page-muted": "#475767",
  "--page-line": "#c3cdd7",
  "--page-accent": "#1f3fae",
  "--page-accent-deep": "#132a7e",
  "--page-accent-fg": "#f5f7f9",
  "--page-accent-soft": "#c6d1f3",
  "--page-slate": "#33475c",
  "--page-kiln": "#17212c",
  "--page-kiln-fg": "#eef2f5",
  "--page-kiln-muted": "#a3b2c1",
  "--page-kiln-line": "#4d6074",
  "--page-ember": "#e2401f",
  "--page-flame": "#ff9a45",
  "--page-white-heat": "#ffeec2",
  "--pot-deep": "#2446b4",
  "--pot-deep-shade": "#17307f",
  "--pot-sage": "#94b7a6",
  "--pot-sage-shade": "#6f9585",
  "--pot-clay": "#a99c8f",
  "--pot-clay-shade": "#877b70",
  "--pot-white": "#f1f0ec",
  "--pot-white-shade": "#aeb9c4",
  "--pot-red": "#b5381f",
  "--pot-red-shade": "#842313",
  "--font-display": font.style.fontFamily,
  "--font-body": font.style.fontFamily,
} as CSSProperties;

const links = [
  ["Glazes", "#glazes"],
  ["Classes", "#classes"],
  ["Kiln", "#kiln"],
  ["Shelves", "#shelves"],
  ["Prices", "#prices"],
];

export default function PotteryStudioPage() {
  return (
    <StudioProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Footring
          </a>
          <nav aria-label="Main">
            {links.map(([name, href]) => (
              <a key={href} href={href}>
                {name}
              </a>
            ))}
          </nav>
          <a className={s.headerVisit} href="#visit">
            Visit
          </a>
        </header>

        <main>
          <Hero />
          <GlazeList />
          <Classes />
          <Firing />
          <Shelves />
          <Prices />

          <section className={s.visit} id="visit" aria-labelledby="visit-title">
            <h2 id="visit-title">Come on a Sunday, the kiln is open</h2>
            <div className={s.visitRows}>
              <p>
                Unit 4, Dyeworks Yard
                <br />
                Stroud, by the canal
                <br />
                Twelve minutes on foot from the station
              </p>
              <dl>
                <div>
                  <dt>Tuesday to Friday</dt>
                  <dd>12:00 to 21:00</dd>
                </div>
                <div>
                  <dt>Saturday and Sunday</dt>
                  <dd>10:00 to 17:00</dd>
                </div>
                <div>
                  <dt>Monday</dt>
                  <dd>Mopping</dd>
                </div>
              </dl>
              <p>
                <a href="mailto:hello@footring.example">hello@footring.example</a>
                <a href="tel:+441632960418">01632 960418</a>
              </p>
            </div>
          </section>
        </main>
        <footer className={s.footer}>
          <svg viewBox="0 0 1440 170" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
            <path d="M0 0H1440V34C1418 36 1406 44 1404 62V92C1404 118 1366 118 1366 92V70C1366 48 1352 40 1326 40H1244C1216 40 1206 52 1206 74V128C1206 156 1164 156 1164 128V80C1164 54 1150 42 1120 42H1052C1030 42 1020 50 1020 64C1020 86 988 86 988 64C988 50 978 40 954 40H806C780 40 768 52 768 76V106C768 132 730 132 730 106V74C730 52 716 42 690 42H632C612 42 604 50 604 66V72C604 92 574 92 574 72V64C574 48 564 40 542 40H398C366 40 352 54 352 84V140C352 170 306 170 306 140V82C306 54 292 40 262 40H196C176 40 168 48 168 62C168 82 138 82 138 62C138 46 126 38 104 38H70C50 38 42 48 42 62V88C42 108 12 108 12 88V54C12 42 8 36 0 34Z" />
          </svg>
          <p>Footring, open pottery studio</p>
          <a href="#top">Dip another bowl</a>
        </footer>
      </div>
    </StudioProvider>
  );
}
