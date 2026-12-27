import { Kumbh_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { Field } from "./field";
import s from "./pinwheel-field.module.css";

const sans = Kumbh_Sans({ subsets: ["latin"] });

const theme = {
  "--hero-bg": "#c4e6f8",
  "--hero-fg": "#0b1f4b",
  "--hero-muted": "#2c4372",
  "--hero-accent": "#0b1f4b",
  "--hero-accent-fg": "#ffffff",
  "--hero-tangerine": "#ff7a1a",
  "--hero-white": "#ffffff",
  "--hero-cobalt": "#1f4fe0",
  "--hero-lime": "#b9e32b",
  "--hero-stem": "#5f86ad",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function PinwheelFieldPage() {
  return (
    <main className={s.root} style={theme}>
      <Field>
        <header className={s.nav}>
          <a href="#home" className={s.brand}>
            <svg viewBox="-12 -12 24 24" aria-hidden="true">
              {[0, 90, 180, 270].map((turn) => (
                <path key={turn} d="M0 0 5.5-5.5 0-11.5Z" transform={`rotate(${turn})`} />
              ))}
            </svg>
            Smallwind
          </a>
          <nav aria-label="Main">
            <a href="#turbines">Turbines</a>
            <a href="#members">Members</a>
          </nav>
        </header>
        <div className={s.text}>
          <h1>
            Any wind
            <br />
            will do
          </h1>
          <p>Small turbines on barns, schools and harbour walls, owned by the people next door.</p>
          <a href="#join" className={s.join}>
            Join the co-op
          </a>
        </div>
      </Field>
    </main>
  );
}
