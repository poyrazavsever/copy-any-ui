import { Figtree, Young_Serif } from "next/font/google";
import { Meadow } from "./meadow";
import { questions } from "./plans";
import s from "./pricing-meadow.module.css";

const display = Young_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-meadow-display",
});
const body = Figtree({ subsets: ["latin"], variable: "--font-meadow-body" });

export default function PricingMeadowPage() {
  return (
    <div className={`${s.root} ${display.variable} ${body.variable}`}>
      <Meadow>
        <section className={s.questions} aria-labelledby="meadow-questions">
          <h2 id="meadow-questions" className={s.heading}>
            Before you ask
          </h2>
          <dl>
            {questions.map((item) => (
              <div key={item.q}>
                <dt>{item.q}</dt>
                <dd>{item.a}</dd>
              </div>
            ))}
          </dl>
        </section>
      </Meadow>
    </div>
  );
}
