import { Red_Hat_Display } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./aircon-install.module.css";
import { Day } from "./day";
import { Evening } from "./evening";
import { Header, Hero } from "./hero";
import { Quote } from "./quote";
import { Renting } from "./renting";
import { RoomProvider } from "./room-context";
import { Service } from "./service";

const face = Red_Hat_Display({ subsets: ["latin"], weight: "variable" });

const theme = {
  "--page-bg": "#ffffff",
  "--page-fg": "#22313d",
  "--page-muted": "#546673",
  "--page-accent": "#22313d",
  "--page-accent-fg": "#ffffff",
  "--page-line": "#c9d3da",
  "--page-soft": "#eff3f6",
  "--page-on-dark": "#a9bac6",
  "--page-cool": "#76cfe6",
  "--page-pale": "#f8f1e6",
  "--page-warm": "#ffa267",
  "--page-air": "#ffffff",
  "--font-display": face.style.fontFamily,
  "--font-body": face.style.fontFamily,
} as CSSProperties;

/** Typical levels in dB(A). `ours` marks the units we fit. */
const SOUNDS = [
  { name: "Leaves in a light wind", db: 20 },
  { name: "Indoor unit, night setting", db: 22, ours: true },
  { name: "Whispering", db: 30 },
  { name: "Indoor unit, by day", db: 38, ours: true },
  { name: "Outdoor unit at 1 m", db: 48, ours: true },
  { name: "Two people talking", db: 60 },
  { name: "Vacuum cleaner", db: 72 },
];

export default function AirconInstallPage() {
  return (
    <RoomProvider>
      <div className={s.root} style={theme} id="top">
        <Header />
        <main>
          <Hero />
          <Evening />
          <Day />

          <section className={s.noise} id="noise" aria-labelledby="noise-title">
            <div className={s.noiseText}>
              <h2 id="noise-title">Will it keep you awake?</h2>
              <p>
                The bigger the words, the louder the sound. Ten decibels more sounds about twice as
                loud. These are typical figures; the data sheet of your unit comes with the quote.
              </p>
            </div>
            <dl className={s.sounds}>
              {SOUNDS.map((sound) => (
                <div
                  key={sound.name}
                  data-ours={sound.ours}
                  style={{ "--loud": ((sound.db - 20) / 52).toFixed(3) } as CSSProperties}
                >
                  <dt>{sound.name}</dt>
                  <dd>{sound.db} dB</dd>
                </div>
              ))}
            </dl>
          </section>

          <Service />
          <Renting />
          <Quote />
        </main>

        <footer className={s.footer}>
          <p className={s.brand}>Tessaly Air</p>
          <p>
            14 Lanyard Street
            <br />
            Orrinford
          </p>
          <p>
            Monday to Friday, 8.00 to 17.30
            <br />
            Saturday, 9.00 to 13.00
          </p>
          <p>
            <a href="tel:+441632960284">01632 960284</a>
            <br />
            <a href="mailto:hello@tessalyair.example">hello@tessalyair.example</a>
          </p>
        </footer>
      </div>
    </RoomProvider>
  );
}
