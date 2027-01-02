import { Plus } from "lucide-react";
import { Red_Hat_Display, Red_Hat_Text } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./apartment-building.module.css";
import { Chooser } from "./chooser";
import { Courtyard } from "./courtyard";
import { Dates } from "./dates";
import { Dock } from "./dock";
import { Hero } from "./hero";
import { HomeProvider } from "./home";
import { Kinds } from "./kinds";
import { Visit } from "./visit";
import { Walk } from "./walk";
import { Wall } from "./wall";

const display = Red_Hat_Display({ subsets: ["latin"], weight: ["500", "700", "800"] });
const body = Red_Hat_Text({ subsets: ["latin"], weight: ["400", "500", "600"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#12352a",
  "--sec-muted": "#4a6157",
  "--sec-accent": "#1f4a3c",
  "--sec-accent-fg": "#ffffff",
  "--sec-sky": "#c4e0f0",
  "--sec-sky-low": "#f3f9fa",
  "--sec-pale": "#eaf3f6",
  "--sec-brick": "#c98476",
  "--sec-rose": "#f8e9e3",
  "--sec-rose-deep": "#8f4334",
  "--sec-light": "#ffd778",
  "--sec-line": "#cfdbd6",
  "--sec-street": "#e6ebe7",
  "--sec-dusk-warm": "#f2b79b",
  "--sec-dusk": "#8fa0c6",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const questions = [
  {
    q: "Will I hear the street?",
    a: "A little, with the windows open. Mulberry Row has a bus every twelve minutes until eleven at night. Bedrooms in most flats face the courtyard; in the top flats one of the three faces the street.",
  },
  {
    q: "Will I smell the bakery?",
    a: "On the first floor, yes, some mornings. Its ovens start at five and the exhaust leaves above the roof. Callum can show you the ducts.",
  },
  {
    q: "Is there parking?",
    a: "No. There are 32 bicycle places, two shared cars on the corner, and resident permits for the street are sold by the council.",
  },
  {
    q: "What if the house is late?",
    a: "Your contract names a latest date. If we pass it, you may step back and your deposit is returned. Have your own solicitor read that page.",
  },
  {
    q: "What does the service charge pay for?",
    a: "Cleaning and light in the stairs, both lifts, building insurance, the courtyard and a fund for big repairs. It is an estimate for the first year and can go up or down.",
  },
  {
    q: "May I bring a dog or a cat?",
    a: "Yes, both. The lease asks only that they do not disturb the neighbours.",
  },
];

export default function ApartmentBuildingPage() {
  return (
    <HomeProvider>
      <div className={s.root} style={theme}>
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Linnet House
          </a>
          <nav aria-label="Main">
            <a href="#flats">Flats</a>
            <a href="#house">The house</a>
            <a href="#walk">Around it</a>
            <a href="#dates">Dates</a>
          </nav>
          <a className={s.headerCall} href="#visit">
            Book a visit
          </a>
        </header>
        <main>
          <Hero />
          <div className={s.docked}>
            <Chooser />
            <Kinds />
            <Wall />
            <Courtyard />
            <Walk />
            <Dates />
            <Dock />
          </div>
          <Visit />
          <section className={s.questions} aria-labelledby="questions-title">
            <h2 id="questions-title">Asked at the site gate</h2>
            <div>
              {questions.map(({ q, a }, i) => (
                <details key={q} open={i === 0}>
                  <summary>
                    {q}
                    <Plus aria-hidden />
                  </summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </section>
        </main>
        <footer className={s.footer}>
          <p>
            <b>Linnet House</b>
            Mulberry Row 8, Otterbridge
          </p>
          <p>
            <a href="tel:+441632960803">01632 960803</a>
            <a href="mailto:hello@linnethouse.example">hello@linnethouse.example</a>
          </p>
          <p>Site office open Tuesday to Saturday, 9.30 to 17.30</p>
          <p className={s.small}>
            Plans, sizes and dates are as designed in January 2027 and may change a little while we
            build. Only the contract is binding.
          </p>
        </footer>
      </div>
    </HomeProvider>
  );
}
