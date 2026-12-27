import { Familjen_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./semaphore-type.module.css";
import { Signal } from "./signal";

const face = Familjen_Grotesk({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });

const theme = {
  "--hero-bg": "#cf301d",
  "--hero-disc": "#e2452f",
  "--hero-far": "#a31f16",
  "--hero-near": "#6d110f",
  "--hero-deep": "#4e0a0b",
  "--hero-fg": "#fff4eb",
  "--hero-muted": "#ffd9cb",
  "--hero-accent": "#fff4eb",
  "--hero-accent-fg": "#6d110f",
  "--font-display": face.style.fontFamily,
  "--font-body": face.style.fontFamily,
} as CSSProperties;

export default function SemaphoreTypeHero() {
  return (
    <section className={s.root} style={theme} id="top" aria-labelledby="overhill-title">
      <header className={s.header}>
        <a href="#top" className={s.brand}>
          Overhill
        </a>
        <nav aria-label="Main">
          <a href="#crews">Crews</a>
          <a href="#prices">Prices</a>
          <a href="#app" className={s.app}>
            Get the app
          </a>
        </nav>
      </header>
      <div className={s.lead}>
        <h1 id="overhill-title">
          No signal?
          <br />
          Pass it on.
        </h1>
        <p>Overhill hops a message from phone to phone until the whole crew has it.</p>
      </div>
      <Signal />
    </section>
  );
}
