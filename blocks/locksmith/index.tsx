import { Phone } from "lucide-react";
import { Hanken_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import { Districts } from "./districts";
import { Dock } from "./dock";
import { Hours } from "./hours";
import { Levels } from "./levels";
import { LockoutProvider } from "./lockout";
import s from "./locksmith.module.css";
import { Path } from "./path";
import { PriceList } from "./price-list";
import { PHONE, rangeText, TEL } from "./rules";
import { Van } from "./van";

const font = Hanken_Grotesk({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#0a1733",
  "--sec-muted": "#46536f",
  "--sec-accent": "#ffd400",
  "--sec-accent-fg": "#0a1733",
  "--sec-tint": "#dde4f0",
  "--sec-line": "#c5cddb",
  "--sec-navy-soft": "#2b3d66",
  "--font-display": font.style.fontFamily,
  "--font-body": font.style.fontFamily,
} as CSSProperties;

const NEVER = [
  [
    "drill first.",
    "We pick. If a lock really has to be drilled, we show you why, the price stays and the replacement is on us.",
  ],
  [
    "add a fee at the door.",
    "The price you hear on the phone is the price on the bill, down to the pound.",
  ],
  ["take cash only.", "Card, phone or cash. The receipt is in your inbox before the van leaves."],
  ["keep a key.", "New keys come out of a sealed bag, counted into your hand."],
];

export default function LocksmithPage() {
  return (
    <LockoutProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Pinwell <span>Locksmiths</span>
          </a>
          <nav aria-label="Main">
            <a href="#price">Price</a>
            <a href="#us">Our van</a>
            <a href="#locks">Locks</a>
            <a href="#hours">Hours</a>
          </nav>
        </header>

        <main>
          <section className={s.hero}>
            <h1>
              Locked <span>out?</span>
            </h1>
            <div className={s.answer}>
              <a className={s.call} href={TEL} id="call">
                <Phone aria-hidden="true" />
                <span>
                  <span className={s.hidden}>Call </span>
                  {PHONE}
                </span>
              </a>
              <p>
                <b>{rangeText({})}</b>
                Fixed on the phone, day and night.
              </p>
            </div>
            <Districts />
          </section>

          <Path />
          <PriceList />

          <section className={s.first} aria-labelledby="first-title">
            <h2 id="first-title">Try these first. They are free.</h2>
            <ol>
              <li>Walk round. The back door is open more often than you think.</li>
              <li>Ring whoever has the spare, even if it is late.</li>
              <li>Renting? Your landlord or agent may hold a key.</li>
            </ol>
            <p>
              <b>Somebody in danger inside, or a pan on the stove?</b> Call 999 before you call us.
            </p>
          </section>

          <section className={s.never} aria-labelledby="never-title">
            <h2 id="never-title">We never</h2>
            <ul>
              {NEVER.map(([what, why]) => (
                <li key={what}>
                  <h3>{what}</h3>
                  <p>{why}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className={s.us} id="us" aria-labelledby="us-title">
            <h2 id="us-title">Look for the yellow van</h2>
            <div className={s.street}>
              <Van />
              <div className={s.card}>
                <svg viewBox="0 0 96 112" aria-hidden="true">
                  <rect width={96} height={112} />
                  <circle cx={48} cy={44} r={20} />
                  <path d="M10 112Q12 74 48 74T86 112Z" />
                </svg>
                <p>
                  <b>Ines Okafor</b>
                  Pinwell Locksmiths
                </p>
                <p className={s.code}>4182</p>
              </div>
            </div>
            <div className={s.checks}>
              <p>
                <b>We text you first.</b> The name, the van number and a four digit code, as soon as
                we set off.
              </p>
              <p>
                <b>The card matches the text.</b> Same name, same code. If it does not match, send
                them away and ring us.
              </p>
              <p>
                <b>We check you too.</b> Once the door is open we ask for something that shows you
                live there.
              </p>
            </div>
          </section>

          <Levels />
          <Hours />
        </main>

        <footer className={s.footer}>
          <p>Still outside?</p>
          <a className={s.number} href={TEL}>
            {PHONE}
          </a>
          <div>
            <p>Pinwell Locksmiths, 4 Cooper Lane, Saltby</p>
            <a href="mailto:hello@pinwell.example">hello@pinwell.example</a>
            <a href="#top">Back to top</a>
          </div>
        </footer>
        <Dock />
      </div>
    </LockoutProvider>
  );
}
