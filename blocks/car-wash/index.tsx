import { Phone } from "lucide-react";
import { Archivo } from "next/font/google";
import type { CSSProperties } from "react";
import { Busy } from "./busy";
import s from "./car-wash.module.css";
import { Dock } from "./dock";
import { Extras } from "./extras";
import { Lane } from "./lane";
import { Pass } from "./pass";
import { Prices } from "./prices";
import { StreetMap } from "./street-map";
import { PHONE, PHONE_LINK } from "./wash";
import { WashProvider } from "./wash-context";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"] });

const theme = {
  "--sec-bg": "#8bd0fb",
  "--sec-fg": "#0a1a33",
  "--sec-muted": "#23405f",
  "--sec-accent": "#ffd42a",
  "--sec-accent-fg": "#0a1a33",
  "--sec-accent-deep": "#f2b90f",
  "--sec-paper": "#ffffff",
  "--sec-pale": "#d3edfe",
  "--sec-line": "#0a1a3329",
  "--sec-on-dark": "#c4d8ee",
  "--font-display": archivo.style.fontFamily,
  "--font-body": archivo.style.fontFamily,
} as CSSProperties;

export default function CarWashPage() {
  return (
    <WashProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a href="#top" className={s.brand}>
            Lather Lane
          </a>
          <nav aria-label="Main">
            <a href="#prices">Prices</a>
            <a href="#pass">Pass</a>
            <a href="#inside">Inside</a>
            <a href="#busy">Busy hours</a>
          </nav>
          <p>No booking, just drive in</p>
          <a href="#find" className={s.findLink}>
            Find us
          </a>
        </header>

        <main>
          <h1 className={s.title}>
            <span>In at the left,</span> <span>out clean</span>
          </h1>
          <Lane />
          <Prices />
          <Pass />
          <Extras />
          <Busy />

          <section className={s.find} id="find" aria-labelledby="find-title">
            <div className={s.findText}>
              <h2 id="find-title">Turn in at Tannery Road</h2>
              <address>
                Lather Lane Hand Car Wash
                <br />
                12 Tannery Road, Ellerby Quay
              </address>
              <dl>
                <div>
                  <dt>Monday to Friday</dt>
                  <dd>8:00 to 19:00</dd>
                </div>
                <div>
                  <dt>Saturday</dt>
                  <dd>8:00 to 18:00</dd>
                </div>
                <div>
                  <dt>Sunday</dt>
                  <dd>9:00 to 16:00</dd>
                </div>
              </dl>
              <p>Last car rolls in 30 minutes before we close. Below 2 °C the lane stays shut.</p>
              <a href={PHONE_LINK} className={s.call}>
                <Phone size={18} aria-hidden="true" />
                {PHONE}
              </a>
            </div>
            <StreetMap />
          </section>
        </main>

        <footer className={s.footer}>
          <p className={s.brand}>Lather Lane</p>
          <p>Every drop is filtered and used again for the next pre-rinse.</p>
          <a href="mailto:hello@latherlane.example">hello@latherlane.example</a>
        </footer>
        <Dock />
      </div>
    </WashProvider>
  );
}
