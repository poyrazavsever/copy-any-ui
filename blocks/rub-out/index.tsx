import { Newsreader, Reenie_Beanie } from "next/font/google";
import { Page } from "./paper";
import s from "./rub-out.module.css";

const serif = Newsreader({ subsets: ["latin"], axes: ["opsz"], variable: "--font-rub-serif" });
const hand = Reenie_Beanie({ subsets: ["latin"], weight: "400", variable: "--font-rub-hand" });

/** Every draft says the same thing in fewer words. The first is set, the others are written. */
const drafts = [
  "We are a full-service editorial consultancy, helping ambitious organisations to articulate their story with clarity, warmth and purpose.",
  "We help people say what they mean, in half the words they had planned.",
  "We take words out.",
];

export default function RubOutSection() {
  return (
    <section
      className={`${s.root} ${serif.variable} ${hand.variable}`}
      aria-label="What our studio does"
    >
      <Page drafts={drafts} />
    </section>
  );
}
