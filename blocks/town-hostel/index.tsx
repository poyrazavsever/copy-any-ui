import { Plus } from "lucide-react";
import { Madimi_One, SUSE } from "next/font/google";
import type { CSSProperties } from "react";
import { Bunks, StayBar } from "./bunks";
import { Extras } from "./extras";
import { Hero } from "./hero";
import { Hobs } from "./hobs";
import { Nav } from "./nav";
import { Person, SKIN } from "./people";
import { StayProvider } from "./stay";
import s from "./town-hostel.module.css";
import { Way } from "./way";
import { Week } from "./week";

const display = Madimi_One({ subsets: ["latin"], weight: "400" });
const body = SUSE({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });

const theme = {
  "--page-bg": "#ffffff",
  "--page-fg": "#2a1b4f",
  "--page-muted": "#5d4f82",
  "--page-accent": "#d23a1a",
  "--page-accent-fg": "#ffffff",
  "--page-sky": "#d3c6fa",
  "--page-mist": "#efe9ff",
  "--page-line": "#d3c8f0",
  "--page-water": "#3b2589",
  "--page-on-water": "#ffffff",
  "--page-leaf": "#27783f",
  "--page-on-leaf": "#ffffff",
  "--page-leaf-soft": "#1d6232",
  "--page-hot": "#ff5a36",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const RULES = [
  "Quiet from eleven.",
  "Wash the pan you used.",
  "Phone calls go downstairs.",
  "Smoke outside the gate.",
  "Say hello first.",
];

const QUESTIONS = [
  [
    "I am coming on my own. Is that odd?",
    "Most people do. Sit at the big table at half past seven and you will know five names by eight.",
  ],
  [
    "Can I arrive in the middle of the night?",
    "Yes. The desk closes at 23:00, and after that the code in your email opens the front door. Your bed will be made and your lamp will be on.",
  ],
  [
    "Do you have a room for women only?",
    "One of the three six-bed rooms is women only, with its own shower. Tell us when you hold the bed and we will put you there if there is space.",
  ],
  [
    "Are children welcome?",
    "Yes, in the twins, with an adult. The shared rooms are for guests of 18 and over.",
  ],
  [
    "What if I have to cancel?",
    "Tell us by 18:00 the day before and you pay nothing. Later than that, we charge the first night.",
  ],
  [
    "Is there a lift?",
    "No. The dorms are up one or two flights and the twins are up three. Ask us before you book if stairs are hard, and we will tell you honestly what we can do.",
  ],
];

export default function TownHostelPage() {
  return (
    <StayProvider>
      <div className={s.root} style={theme} id="top">
        <Nav />
        <main>
          <Hero />
          <Bunks />
          <Week />
          <Extras />
          <Hobs />
          <Way />

          <section className={s.rules} aria-labelledby="rules-title">
            <h2 id="rules-title">House rules, all five</h2>
            <ol>
              {RULES.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ol>
          </section>

          <section className={s.questions} id="questions" aria-labelledby="questions-title">
            <h2 id="questions-title">Before you pack</h2>
            <div>
              {QUESTIONS.map(([question, answer]) => (
                <details key={question} name="hostel-questions">
                  <summary>
                    {question}
                    <Plus aria-hidden="true" size={24} />
                  </summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </section>
        </main>

        <footer className={s.footer}>
          <div className={s.footText}>
            <p className={s.brand}>Moorhen</p>
            <address>
              2 Oar Street, Ashlode
              <br />
              Desk open 8:00 to 23:00
            </address>
            <p>
              <a href="tel:+441632960581">01632 960581</a>
              <a href="mailto:beds@moorhen.example">beds@moorhen.example</a>
            </p>
          </div>
          <svg className={s.crew} viewBox="0 0 620 104" aria-hidden="true">
            <Person
              x={40}
              y={100}
              skin={SKIN.a}
              top="#3c9a4a"
              hair="#a8623a"
              cut="long"
              bag="#ee4b2b"
            />
            <Person
              x={130}
              y={100}
              skin={SKIN.d}
              top="#ffc93f"
              legs="#c9371a"
              arms="M-9-57L-13-36M9-57L22-66L20-84"
            />
            <Person x={226} y={100} skin={SKIN.c} top="#ee4b2b" cut="bun" bag="#2a1b4f" />
            <Person x={300} y={100} skin={SKIN.b} top="#b9a5f2" legs="#256b38" />
            <Person
              x={410}
              y={100}
              skin={SKIN.a}
              top="#7a5fd0"
              hair="#c9371a"
              arms="M-9-57L-22-66L-20-84M9-57L13-36"
            />
            <Person
              x={496}
              y={100}
              skin={SKIN.c}
              top="#3c9a4a"
              cut="long"
              hair="#3b2016"
              legs="#7a5fd0"
              bag="#ffc93f"
            />
            <Person x={584} y={100} skin={SKIN.d} top="#ee4b2b" cut="bun" />
          </svg>
        </footer>
        <StayBar />
      </div>
    </StayProvider>
  );
}
