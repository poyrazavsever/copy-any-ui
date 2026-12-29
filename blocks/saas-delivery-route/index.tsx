import { Plus } from "lucide-react";
import { Atkinson_Hyperlegible_Next } from "next/font/google";
import type { CSSProperties } from "react";
import { Drawings } from "./art";
import { Cost } from "./cost";
import { Driver } from "./driver";
import { Hero } from "./hero";
import { Message } from "./message";
import { Price } from "./price";
import s from "./saas-delivery-route.module.css";
import { Start } from "./start";
import { Week } from "./week";

const sans = Atkinson_Hyperlegible_Next({ subsets: ["latin"], weight: ["400", "600", "800"] });

const theme = {
  "--sec-bg": "#e5e9e7",
  "--sec-fg": "#0b3528",
  "--sec-muted": "#45605a",
  "--sec-accent": "#ff6a1f",
  "--sec-accent-fg": "#0b3528",
  "--sec-paper": "#ffffff",
  "--sec-line": "#c9d2ce",
  "--sec-soft-on-dark": "#a9c7bc",
  "--map-road": "#ffffff",
  "--map-lane": "#f0f3f1",
  "--map-water": "#cbd8d8",
  "--map-park": "#d8e2da",
  "--van-glass": "#d5e2dd",
  "--van-tyre": "#17231f",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

const LINKS = [
  ["#driver", "Driver"],
  ["#message", "Texts"],
  ["#week", "Week"],
  ["#cost", "Costs"],
  ["#price", "Prices"],
] as const;

const QUESTIONS = [
  [
    "Is it always the shortest round?",
    "Not always. Homeby drives to the nearest stop first, then turns stretches of the round around for as long as that saves distance. With ten or twenty stops the result is usually close to the shortest. You can still move any stop yourself.",
  ],
  [
    "What if a time window cannot be kept?",
    "The stop tells you how many minutes late it would be. You decide whether to move it or to ring the customer.",
  ],
  [
    "Does it know about traffic?",
    "No. It counts with an average town speed that you can change. If the bridge is closed, the driver moves the stop and the times follow.",
  ],
  [
    "How do my orders get in?",
    "Type them, or paste a column of addresses from a spreadsheet. Standing orders come back by themselves on their weekday.",
  ],
  [
    "What do you keep about my customers?",
    "Name, address, phone number and who took the delivery. Names given at the door are deleted after 90 days.",
  ],
  [
    "Can I stop in the quiet months?",
    "Yes. You pay by the month and can pause any van. Your rounds stay where they are.",
  ],
];

function Brand() {
  return (
    <a className={s.brand} href="#top">
      <svg viewBox="0 0 28 28" aria-hidden="true">
        <path
          d="M14 24H9a7 7 0 0 1-7-7v-2A11 11 0 0 1 13 4h3a10 10 0 0 1 10 10v2a8 8 0 0 1-5 7"
          fill="none"
          stroke="var(--sec-accent)"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="14" cy="24" r="4" fill="currentColor" />
      </svg>
      Homeby
    </a>
  );
}

export default function SaasDeliveryRoutePage() {
  return (
    <div className={s.root} style={theme} id="top">
      <Drawings />
      <header className={s.header}>
        <Brand />
        <nav aria-label="Page">
          {LINKS.map(([href, text]) => (
            <a key={href} href={href}>
              {text}
            </a>
          ))}
        </nav>
        <a className={s.try} href="#start">
          Start free
        </a>
      </header>

      <main>
        <Hero />
        <Driver />
        <Message />
        <Week />
        <Cost />
        <Price />
        <section className={s.questions} id="questions" aria-labelledby="questions-title">
          <h2 id="questions-title">Fair questions</h2>
          <div>
            {QUESTIONS.map(([q, a], i) => (
              <details key={q} open={i === 0}>
                <summary>
                  {q}
                  <Plus size={22} aria-hidden="true" />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
        <Start />
      </main>

      <footer className={s.footer}>
        <Brand />
        <p>
          <a href="mailto:hello@homeby.example">hello@homeby.example</a>
          <a href="tel:+441632960356">01632 960356</a>
        </p>
        <p>Weekdays from 05:00, because you are up too.</p>
      </footer>
    </div>
  );
}
