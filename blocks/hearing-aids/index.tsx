import { Plus } from "lucide-react";
import { Fira_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { Battery } from "./battery";
import { ChoiceProvider } from "./choice";
import { QUESTIONS, SHOPS } from "./data";
import { Ear } from "./ear";
import { Fitting } from "./fitting";
import s from "./hearing-aids.module.css";
import { Hero } from "./hero";
import { Price } from "./price";
import { Sound } from "./sound";
import { Trial } from "./trial";

const sans = Fira_Sans({ subsets: ["latin"], weight: ["400", "500"] });

const theme = {
  "--page-bg": "#ffffff",
  "--page-ground": "#ffe3cc",
  "--page-soft": "#fff2e7",
  "--page-fg": "#0b3139",
  "--page-muted": "#46626a",
  "--page-line": "#d5dedf",
  "--page-accent": "#ff7059",
  "--page-accent-fg": "#0b2c33",
  "--page-deep": "#0b3a44",
  "--page-deep-2": "#15505c",
  "--page-on-deep": "#ffffff",
  "--page-soft-on-deep": "#b9d3d6",
  "--page-error": "#b3261e",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function HearingAidsPage() {
  return (
    <ChoiceProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top">
            corrow
          </a>
          <nav aria-label="Main">
            <a href="#fit">How it sits</a>
            <a href="#sound">Noise</a>
            <a href="#battery">Battery</a>
            <a href="#price">Price</a>
            <a href="#questions">Questions</a>
          </nav>
          <a className={s.headerButton} href="#fitting">
            Book a fitting
          </a>
        </header>
        <main>
          <Hero />
          <Ear />
          <Sound />
          <Battery />
          <Trial />
          <Price />
          <Fitting />

          <section className={s.doctor} aria-labelledby="doctor-title">
            <h2 id="doctor-title">When to see a doctor, not us</h2>
            <div className={s.today}>
              <h3>Today</h3>
              <p>
                Your hearing dropped suddenly, within hours or a few days, in one ear or both. Ring
                your doctor or 111 the same day. Early treatment can matter.
              </p>
            </div>
            <div className={s.soon}>
              <h3>Before you buy anything</h3>
              <ul>
                <li>Your ear hurts, bleeds or leaks fluid</li>
                <li>One ear hears clearly worse than the other</li>
                <li>You feel the room spin</li>
                <li>You hear ringing on one side only, or a beat like your pulse</li>
              </ul>
              <p>
                If we notice any of these at a fitting, we stop and write a note for your doctor.
                Our hearing aids are for adults of 18 and over.
              </p>
            </div>
          </section>

          <section className={s.questions} id="questions" aria-labelledby="questions-title">
            <h2 id="questions-title">Asked at the counter</h2>
            <div>
              {QUESTIONS.map((item, i) => (
                <details key={item.q} name="questions" open={i === 0}>
                  <summary>
                    {item.q}
                    <Plus aria-hidden="true" />
                  </summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </section>
        </main>
        <footer className={s.footer}>
          <p className={s.brand}>corrow</p>
          <ul>
            {SHOPS.map((p) => (
              <li key={p.id}>
                <b>{p.name}</b>
                {p.street}
              </li>
            ))}
          </ul>
          <p>
            <a href="tel:01632960284">01632 960284</a>
            <a href="mailto:hello@corrow.example">hello@corrow.example</a>
            Monday to Saturday, 9 to 5
          </p>
        </footer>
      </div>
    </ChoiceProvider>
  );
}
