import { Plus } from "lucide-react";
import { Archivo } from "next/font/google";
import type { CSSProperties } from "react";
import { ChoiceProvider } from "./choice";
import { Compare } from "./compare";
import { First } from "./first";
import { Join } from "./join";
import { Leaving } from "./leaving";
import s from "./pricing-gym.module.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#14184a",
  "--sec-muted": "#555a80",
  "--sec-line": "#d9dcee",
  "--sec-accent": "#2430dc",
  "--sec-accent-fg": "#ffffff",
  "--sec-pale": "#e6e9ff",
  "--sec-coral": "#ff6a55",
  "--sec-coral-deep": "#d8432f",
  "--sec-wrong": "#b52a18",
  "--sec-steel": "#a9afc6",
  "--sec-steel-deep": "#8288a6",
  "--font-display": archivo.style.fontFamily,
  "--font-body": archivo.style.fontFamily,
} as CSSProperties;

const questions = [
  [
    "Is there a joining fee?",
    "No. The price you read above is all there is, and lockers and showers are in it.",
  ],
  [
    "I have never lifted anything. Where do I begin?",
    "With a first hour on the floor with one of our coaches. Every pass has one, and you book it at the desk.",
  ],
  [
    "Can I change from one pass to another?",
    "Yes, on any day. What is left of a month or a book is taken off the price of the new pass.",
  ],
  [
    "What does off-peak mean at the weekend?",
    "The off-peak price covers Monday to Friday, 10:00 to 16:00. On other days you can buy a single visit for £11.",
  ],
  [
    "How old do I have to be?",
    "Sixteen to train alone. From twelve you can come to the Saturday youth class with a parent's signature.",
  ],
];

export default function PricingGymPage() {
  return (
    <ChoiceProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Fairlead Gym
          </a>
          <nav aria-label="On this page">
            <a href="#compare">Compare</a>
            <a href="#hall">The hall</a>
            <a href="#leaving">Pause or stop</a>
            <a href="#questions">Questions</a>
          </nav>
          <a className={s.headJoin} href="#join">
            Join
          </a>
        </header>

        <main>
          <First />
          <Compare />

          <section className={s.hall} id="hall" aria-labelledby="hall-title">
            {/* biome-ignore lint/performance/noImgElement: plain img keeps the block copy-paste friendly */}
            <img
              src="/blocks/pricing-gym/morning.webp"
              width="800"
              height="690"
              alt="A kettlebell on the floor in low morning sun, with a long shadow"
              loading="lazy"
            />
            <div>
              <h2 id="hall-title">Come and look before you pay</h2>
              <p>
                Somebody shows you round every Saturday at 10:00. It takes twenty minutes, and you
                can stay and train for free that morning.
              </p>
              <dl>
                <div>
                  <dt>Monday to Friday</dt>
                  <dd>6:00 to 22:00</dd>
                </div>
                <div>
                  <dt>Saturday and Sunday</dt>
                  <dd>8:00 to 18:00</dd>
                </div>
              </dl>
            </div>
            {/* biome-ignore lint/performance/noImgElement: plain img keeps the block copy-paste friendly */}
            <img
              src="/blocks/pricing-gym/ring.webp"
              width="1000"
              height="1250"
              alt="A wooden gymnastic ring hanging in the hall"
              loading="lazy"
            />
          </section>

          <Leaving />

          <section className={s.questions} id="questions" aria-labelledby="questions-title">
            <h2 id="questions-title">Asked at the desk</h2>
            <div>
              {questions.map(([question, answer], i) => (
                <details key={question} name="gym-questions" open={i === 0}>
                  <summary>
                    {question}
                    <Plus aria-hidden="true" />
                  </summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </section>

          <Join />
        </main>

        <footer className={s.footer}>
          <p>Fairlead Gym, 18 Lockmaster Way, Osterwick</p>
          <a href="tel:+441632960284">01632 960284</a>
          <a href="mailto:desk@fairleadgym.example">desk@fairleadgym.example</a>
        </footer>
      </div>
    </ChoiceProvider>
  );
}
