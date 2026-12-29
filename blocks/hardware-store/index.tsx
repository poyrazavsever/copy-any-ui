import { Saira_Extra_Condensed, Source_Sans_3 } from "next/font/google";
import type { CSSProperties } from "react";
import { BagButton, BagProvider } from "./bag";
import { Hire, Paint, Trade } from "./counter";
import { HOURS, KEYS, money, PHONE, TEL } from "./data";
import { Drawers } from "./drawers";
import s from "./hardware-store.module.css";
import { Hero } from "./hero";

const display = Saira_Extra_Condensed({ subsets: ["latin"], weight: ["600", "700"] });
const body = Source_Sans_3({ subsets: ["latin"], weight: ["400", "600"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#1c2126",
  "--sec-muted": "#4c565d",
  "--sec-accent": "#d3121c",
  "--sec-accent-fg": "#ffffff",
  "--sec-accent-deep": "#ab0b14",
  "--sec-zinc": "#b4bdc2",
  "--sec-zinc-light": "#e5e9eb",
  "--sec-zinc-mid": "#cbd2d6",
  "--sec-zinc-dark": "#8f9aa1",
  "--sec-inside": "#2b3238",
  "--sec-on-dark": "#c3cbd0",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

function Keys() {
  return (
    <section className={s.keys} id="keys" aria-labelledby="keys-title">
      <svg viewBox="0 0 1200 250" className={s.key} aria-hidden="true">
        <path
          fillRule="evenodd"
          d="M125 5H215L300 60V78H1110L1175 125L1140 160L1090 160L1055 132L1015 172H985L945 120L905 172H870L830 140L790 172H755L712 108L670 172H630L590 150L550 172H300V190L215 245H125L40 190V60ZM115 125A32 32 0 1 0 179 125A32 32 0 1 0 115 125Z"
        />
        <path d="M300 100H1138" />
      </svg>
      <h2 id="keys-title">Keys cut while you stand&nbsp;there</h2>
      <div className={s.keyText}>
        <ul>
          {KEYS.map(([name, wait, pence]) => (
            <li key={name}>
              <b>{name}</b>
              <span>{wait}</span>
              <strong>{money(pence)}</strong>
            </li>
          ))}
        </ul>
        <p>
          Bring the original, not a copy of a copy. If the new key does not turn, bring it back and
          we cut it again for nothing. We do not cut car keys.
        </p>
      </div>
    </section>
  );
}

function Hours() {
  const at = (hour: number) => `${((hour - 6) / 12) * 100}%`;
  return (
    <section className={s.hours} id="hours" aria-labelledby="hours-title">
      <h2 id="hours-title">Open when the job&nbsp;starts</h2>
      <dl>
        {HOURS.map((h) => (
          <div key={h.day}>
            <dt>{h.day}</dt>
            <dd>
              <span
                className={s.bar}
                aria-hidden="true"
                style={{ "--from": at(h.from), "--to": at(h.to) } as CSSProperties}
              />
              {h.text}
            </dd>
          </div>
        ))}
      </dl>
      <div className={s.find}>
        <address>
          Brackett Hardware
          <br />
          31 Hob Street, Stainwick
        </address>
        <p>
          <a href={TEL}>{PHONE}</a>
          <a href="mailto:counter@brackett.example">counter@brackett.example</a>
        </p>
        <p>Loading bay behind the shop, in from Mill Yard. Twenty minutes, no ticket.</p>
      </div>
    </section>
  );
}

export default function HardwareStorePage() {
  return (
    <BagProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Brackett <span>Hardware</span>
          </a>
          <nav aria-label="Page">
            <a href="#drawers">Drawers</a>
            <a href="#keys">Keys</a>
            <a href="#paint">Paint</a>
            <a href="#hire">Hire</a>
            <a href="#trade">Trade</a>
            <a href="#hours">Hours</a>
          </nav>
          <BagButton />
        </header>
        <main>
          <Hero />
          <Drawers />
          <Keys />
          <Paint />
          <Hire />
          <Trade />
          <Hours />
        </main>
        <footer className={s.footer}>
          <p>Brackett Hardware. Sold singly since the first screw.</p>
          <a href="#top">Back to the wall</a>
        </footer>
      </div>
    </BagProvider>
  );
}
