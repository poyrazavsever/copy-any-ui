import { Geologica } from "next/font/google";
import type { CSSProperties } from "react";
import { Bring } from "./bring";
import { Count } from "./count";
import { Hero } from "./hero";
import { Orders } from "./orders";
import { Price } from "./price";
import s from "./saas-stock.module.css";
import { Sold } from "./sold";
import { Start } from "./start";

const geologica = Geologica({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#faf9f4",
  "--sec-fg": "#05303a",
  "--sec-muted": "#42606a",
  "--sec-accent": "#ff6a1f",
  "--sec-accent-fg": "#05303a",
  "--sec-accent-line": "#c2470c",
  "--sec-sheet": "#ffffff",
  "--sec-pale": "#d5e6e4",
  "--sec-line": "#c3d2d1",
  "--sec-edge": "#6d868b",
  "--sec-deep-line": "#2a545d",
  "--sec-deep-muted": "#b3cccd",
  "--font-display": geologica.style.fontFamily,
  "--font-body": geologica.style.fontFamily,
} as CSSProperties;

const LINKS = [
  ["#count", "Stock-take"],
  ["#orders", "Orders"],
  ["#sold", "What sold"],
  ["#price", "Price"],
];

const QUESTIONS = [
  [
    "Do I need a scanner?",
    "No. The camera of your phone reads the barcode. If you already own a Bluetooth scanner that types like a keyboard, that works too.",
  ],
  [
    "What about things without a barcode?",
    "Eggs, loose screws, bread: give them a name, or print a label with a code that is only valid in your shop.",
  ],
  [
    "Does it order by itself?",
    "Only if you switch that on, supplier by supplier. Otherwise an order waits until somebody presses send.",
  ],
  [
    "The cellar has no signal.",
    "Scan anyway. The phone keeps the counts and adds them to the rest when it is back upstairs.",
  ],
  [
    "What if I sell more in December?",
    "Sales per day come from your last 28 days, so the limit moves along. Before a holiday you can raise the reserve by hand.",
  ],
];

export default function SaasStockPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <header className={s.header}>
        <a className={s.brand} href="#top">
          <svg viewBox="0 0 34 30" width="34" height="30" aria-hidden="true">
            <path d="M4 4h10v18H4z" fill="var(--sec-fg)" />
            <path d="M18 12h10v10H18z" fill="var(--sec-accent)" />
            <path d="M0 24h34v5H0z" fill="var(--sec-fg)" />
          </svg>
          Lowshelf
        </a>
        <nav aria-label="Page">
          {LINKS.map(([href, label]) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </nav>
        <a className={s.headerCta} href="#start">
          Try it free
        </a>
      </header>

      <main>
        <Hero />
        <Count />
        <Orders />
        <Sold />
        <Bring />
        <Price />
        <section className={s.last} aria-labelledby="questions-title">
          <div>
            <h2 id="questions-title">Before you ask</h2>
            <dl className={s.questions}>
              {QUESTIONS.map(([q, a]) => (
                <div key={q}>
                  <dt>{q}</dt>
                  <dd>{a}</dd>
                </div>
              ))}
            </dl>
          </div>
          <Start />
        </section>
      </main>

      <footer className={s.footer}>
        <p>Lowshelf, 3 Ropewalk Yard, Skerrow</p>
        <p>
          <a href="tel:+441632960425">01632 960425</a>
          <a href="mailto:hello@lowshelf.example">hello@lowshelf.example</a>
        </p>
      </footer>
    </div>
  );
}
