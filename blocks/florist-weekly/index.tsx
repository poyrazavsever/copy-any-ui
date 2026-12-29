import { Rethink_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { Calendar } from "./calendar";
import s from "./florist-weekly.module.css";
import { FlowerDefs } from "./flowers";
import { Header, Hero } from "./hero";
import { OrderProvider } from "./order";
import { Round } from "./round";
import { Season } from "./season";
import { Singles } from "./singles";
import { Work } from "./work";

const sans = Rethink_Sans({ subsets: ["latin"], weight: ["400", "500", "600"] });

const theme = {
  "--sec-bg": "#ff6138",
  "--sec-fg": "#062b1c",
  "--sec-muted": "#36574a",
  "--sec-accent": "#ffd6da",
  "--sec-accent-fg": "#062b1c",
  "--sec-line": "rgba(6, 43, 28, 0.28)",
  "--sec-green": "#07301f",
  "--sec-green-line": "rgba(255, 214, 218, 0.26)",
  "--sec-green-quiet": "#5d8570",
  "--sec-shadow": "#f3b3ba",
  "--sec-leaf": "#17613f",
  "--sec-veil": "rgba(6, 43, 28, 0.6)",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

const tips = [
  {
    title: "Cut them again",
    text: "Two centimetres off the end, at a slant, with a sharp knife. A fresh cut drinks better.",
  },
  {
    title: "Strip the low leaves",
    text: "Leaves under water rot, and dirty water shortens the life of a bunch.",
  },
  {
    title: "Change the water",
    text: "Every second day, all of it. Rinse the vase while you are there.",
  },
  {
    title: "Keep them off the fruit",
    text: "Ripe fruit gives off ethylene, a gas that ages many flowers. Hot sun and radiators tire them too.",
  },
];

/** One tulip lying on its side, the cut end first. */
function LongTulip({ upright }: { upright?: boolean }) {
  return (
    <svg
      className={upright ? s.tulipUp : s.tulipFlat}
      viewBox={upright ? "0 0 220 1360" : "0 0 1360 300"}
      aria-hidden="true"
    >
      <g transform={upright ? "translate(-60 1360) rotate(-90)" : undefined}>
        <path d="M250 168C380 40 600 6 800 60 690 150 470 196 250 168Z" className={s.leafLight} />
        <path
          d="M0 176L24 148C400 170 760 178 1130 142V164C760 202 400 196 0 176Z"
          className={s.leafDark}
        />
        <path d="M330 176C470 296 690 304 850 236 720 160 520 146 330 176Z" className={s.leafMid} />
        <g transform="translate(1120 153) rotate(86) scale(2.25)">
          <use href="#fw-tulip" />
        </g>
      </g>
    </svg>
  );
}

export default function FloristWeeklyPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <FlowerDefs />
      <OrderProvider>
        <Header />
        <main>
          <Hero />
          <Calendar />
          <Season />
          <Singles />
          <section className={s.last} aria-labelledby="fw-last-title">
            <h2 id="fw-last-title">Make them last till the next Friday</h2>
            <LongTulip />
            <div className={s.tips}>
              <LongTulip upright />
              <ol>
                {tips.map((t) => (
                  <li key={t.title}>
                    <h3>{t.title}</h3>
                    <p>{t.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>
          <Work />
          <Round />
        </main>
      </OrderProvider>
    </div>
  );
}
