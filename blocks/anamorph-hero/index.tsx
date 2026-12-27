import { Zalando_Sans, Zalando_Sans_Expanded } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./anamorph-hero.module.css";
import { Illusion } from "./illusion";
import { Ticket } from "./ticket";

const display = Zalando_Sans_Expanded({ subsets: ["latin"] });
const body = Zalando_Sans({ subsets: ["latin"] });

const theme = {
  "--hero-bg": "#5b16e8",
  "--hero-deep": "#3a07ad",
  "--hero-lamp": "#ff8fc7",
  "--hero-fg": "#ffffff",
  "--hero-muted": "#e4d6ff",
  "--hero-accent": "#ff7a2b",
  "--hero-accent-fg": "#22085c",
  "--hero-card": "#ffffff",
  "--hero-card-fg": "#22085c",
  "--hero-card-line": "#d9ccf5",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function AnamorphHeroPage() {
  return (
    <main className={s.root} style={theme}>
      <Illusion>
        <header className={s.nav} data-shade>
          <a href="#top" className={s.brand}>
            Askew
          </a>
          <p>
            3 to 6 June 2027
            <br />
            The Old Tram Shed, Leith
          </p>
        </header>
        <div className={s.words}>
          <h1>
            <span data-shade>It only</span> <span data-shade>works</span>{" "}
            <span data-shade>from</span> <span data-shade>here.</span>
          </h1>
          <p data-shade>A festival of illusions. Sixty things that are not what they are.</p>
          <Ticket />
        </div>
      </Illusion>
    </main>
  );
}
