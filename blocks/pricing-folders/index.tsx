import { Host_Grotesk } from "next/font/google";
import { Desk } from "./desk";
import s from "./pricing-folders.module.css";

const sans = Host_Grotesk({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-folders",
});

const questions = [
  {
    q: "My books are a mess. Can I still start?",
    a: "Yes. We sort out the past twelve months first, for a fixed $90 per month of backlog. You see the total before we touch anything.",
  },
  {
    q: "Do I have to change my software?",
    a: "No. We work in what you already use. If a spreadsheet is all you have, we set up something better in the first week and show you around it.",
  },
  {
    q: "What if I go over my transactions?",
    a: "Nothing happens the first time. If it happens three months running, we ring you and suggest the next folder up.",
  },
  {
    q: "How do I leave?",
    a: "Send one email. You pay to the end of the month and get every file back, named and in order.",
  },
];

export default function PricingFoldersPage() {
  return (
    <div className={`${s.root} ${sans.variable}`}>
      <Desk>
        <section id="questions" className={s.questions} aria-labelledby="folders-questions">
          <h2 id="folders-questions" className={s.h2}>
            Before you ask
          </h2>
          <div className={s.answers}>
            {questions.map(({ q, a }) => (
              <details key={q} className={s.answer}>
                <summary>
                  {q}
                  <span className={s.plus} aria-hidden="true" />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
      </Desk>
    </div>
  );
}
