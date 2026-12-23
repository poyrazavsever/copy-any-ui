import { Hanken_Grotesk } from "next/font/google";
import { EmberRows } from "./ember-rows";
import s from "./faq.module.css";

export const metadata = { title: "FAQ section · drapeui" };

const grotesk = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-faq" });

export default function FaqSection() {
  return (
    <section className={`${s.root} ${grotesk.variable}`} aria-labelledby="faq-title">
      <h2 id="faq-title" className={s.title}>
        FAQ
      </h2>
      <EmberRows />
    </section>
  );
}
