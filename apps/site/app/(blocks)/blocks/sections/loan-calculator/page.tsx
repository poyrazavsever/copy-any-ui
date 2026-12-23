import { Onest, Source_Serif_4 } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import { Calculator } from "./calculator";
import s from "./loan-calculator.module.css";
import { Mark } from "./mark";

export const metadata = blockMetadata("sections", "loan-calculator");

const sans = Onest({ subsets: ["latin"], variable: "--font-loan" });
const serif = Source_Serif_4({ subsets: ["latin"], variable: "--font-loan-serif" });

/** Yearly rate, fixed for the whole term. */
const rate = 0.052;

export default function LoanCalculatorSection() {
  return (
    <section
      className={`${s.root} ${sans.variable} ${serif.variable}`}
      aria-labelledby="loan-calculator-title"
    >
      <Mark className={s.backdrop} />
      <header className={s.head}>
        <h2 id="loan-calculator-title" className={s.title}>
          Know the number before the viewing
        </h2>
        <p className={s.intro}>
          Your rate is fixed at {(rate * 100).toFixed(1)}% for the whole loan. Change the price, the
          deposit or the years and see where the money goes.
        </p>
      </header>
      <Calculator rate={rate} />
    </section>
  );
}
