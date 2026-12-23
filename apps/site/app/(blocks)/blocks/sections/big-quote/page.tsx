import { Poppins } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import s from "./big-quote.module.css";
import { Speakers } from "./speakers";

export const metadata = blockMetadata("sections", "big-quote");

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
