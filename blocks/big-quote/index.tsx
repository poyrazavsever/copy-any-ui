import { Poppins } from "next/font/google";
import s from "./big-quote.module.css";
import { Speakers } from "./speakers";

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-quote" });

export default function BigQuoteSection() {
  return (
    <section className={`${s.root} ${poppins.variable}`} aria-labelledby="quote-title">
      <h2 id="quote-title" className={s.title}>
        Riders, not reviewers
      </h2>
      <Speakers />
    </section>
  );
}
