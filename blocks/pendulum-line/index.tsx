import { Funnel_Display } from "next/font/google";
import type { CSSProperties } from "react";
import { firstLaunch, paths } from "./figure";
import { Harmonograph } from "./harmonograph";
import s from "./pendulum-line.module.css";

const grotesk = Funnel_Display({ subsets: ["latin"] });

const theme = {
  "--hero-bg": "#007c3d",
  "--hero-deep": "#006b34",
  "--hero-fg": "#f6f8ee",
  "--hero-accent": "#f6f8ee",
  "--hero-accent-fg": "#005c2c",
  "--font-display": grotesk.style.fontFamily,
  "--font-body": grotesk.style.fontFamily,
} as CSSProperties;

/** The finished figure, drawn on the server: it stands there before the pen has moved. */
function Still() {
  return (
    <svg viewBox="0 0 4000 4000" className={s.still} aria-hidden="true">
      {paths(firstLaunch).map((p) => (
        <path key={p.width} d={p.d} strokeWidth={p.width} />
      ))}
    </svg>
  );
}

export default function PendulumLinePage() {
  return (
    <main className={s.root} style={theme}>
      <header className={s.top}>
        <a href="#top" className={s.brand}>
          Tarn Strings
        </a>
        <nav aria-label="Main">
          <a href="#strings">Strings</a>
          <a href="#tuning">Tuning</a>
          <a href="#visit">Visit</a>
        </nav>
      </header>

      <h1 className={s.title}>
        Let it <br />
        ring
      </h1>

      <div className={s.words}>
        <p>We wind strings by hand and tune by ear, until two notes swing as one.</p>
        <a href="#book" className={s.book}>
          Book a tuning
        </a>
      </div>

      <Harmonograph still={<Still />} />
    </main>
  );
}
