import { Hanken_Grotesk, Space_Grotesk } from "next/font/google";
import { Neon } from "./neon";
import s from "./pricing-neon.module.css";

const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-neon-display" });
const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-neon-body" });

const questions = [
  {
    q: "What counts as a person?",
    a: "Anyone who can deploy or read the logs. Clients who only open a preview link are free.",
  },
  {
    q: "What if someone joins mid-month?",
    a: "Add them. If you outgrow the plan we move you up that day and charge only for the days left.",
  },
  {
    q: "Do you bill for traffic spikes?",
    a: "No. We email you at 80 percent. Go over twice in a row and we talk about the next plan.",
  },
  {
    q: "There are more than fifty of us.",
    a: "Then a price list is the wrong place to look. Write to us and we will set up House around you.",
  },
];

export default function PricingNeonPage() {
  return (
    <main className={`${s.root} ${display.variable} ${body.variable}`}>
      <Neon>
        <section className={s.questions} aria-labelledby="neon-questions">
          <h2 id="neon-questions" className={s.h2}>
            Before you move in
          </h2>
          <dl>
            {questions.map(({ q, a }) => (
              <div key={q}>
                <dt>{q}</dt>
                <dd>{a}</dd>
              </div>
            ))}
          </dl>
        </section>
      </Neon>
    </main>
  );
}
