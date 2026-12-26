import { Bodoni_Moda, Hanken_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import { Collection } from "./collection";
import { Hero } from "./hero";
import { Member } from "./member";
import s from "./museum.module.css";
import { Plan } from "./plan";
import { Tickets, VisitProvider, WhatsOn } from "./visit";

const display = Bodoni_Moda({ subsets: ["latin"], axes: ["opsz"] });
const body = Hanken_Grotesk({ subsets: ["latin"] });

const theme = {
  "--page-bg": "#0b3b3c",
  "--page-deep": "#072c2e",
  "--page-raised": "#114a4a",
  "--page-fg": "#f3f5ec",
  "--page-muted": "#a9c8c1",
  "--page-line": "#2a5e5d",
  "--page-accent": "#ff6f55",
  "--page-accent-text": "#ff8b74",
  "--page-accent-fg": "#082f30",
  "--page-chalk": "#f3f5ec",
  "--page-chalk-line": "#c9d3cb",
  "--page-chalk-muted": "#48655f",
  "--page-shade": "#115052",
  "--page-coral": "#ff6f55",
  "--page-coral-deep": "#b13421",
  "--page-water": "#2b7f7d",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const links = [
  ["Collection", "#collection"],
  ["What’s on", "#whats-on"],
  ["Rooms", "#rooms"],
  ["Membership", "#membership"],
];

export default function MuseumPage() {
  return (
    <VisitProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Mote
          </a>
          <nav aria-label="Main">
            {links.map(([name, href]) => (
              <a key={href} href={href}>
                {name}
              </a>
            ))}
          </nav>
          <a className={s.headerBook} href="#visit">
            Tickets
          </a>
        </header>
        <main>
          <Hero />
          <Collection />
          <WhatsOn />
          <Tickets />
          <Plan />
          <Member />
        </main>
        <footer className={s.footer}>
          <div className={s.footRow}>
            <p>
              Old Pilot House
              <br />
              Harbour Street, Kirkwall
            </p>
            <p>
              Tuesday to Sunday, 10:00 to 17:00
              <br />
              Thursday until 21:00, closed Mondays
            </p>
            <p>
              <a href="mailto:hello@mote.example">hello@mote.example</a>
              <br />
              <a href="tel:+441632960142">01632 960142</a>
            </p>
          </div>
          <p className={s.giant} aria-hidden="true">
            Mote
          </p>
        </footer>
      </div>
    </VisitProvider>
  );
}
