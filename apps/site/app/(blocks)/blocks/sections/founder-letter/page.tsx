import { EB_Garamond, Mrs_Saint_Delafield } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import s from "./founder-letter.module.css";
import { Letter } from "./letter";

export const metadata = blockMetadata("sections", "founder-letter");

const serif = EB_Garamond({ subsets: ["latin"], variable: "--font-letter-serif" });
const hand = Mrs_Saint_Delafield({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-letter-hand",
});

export default function FounderLetterSection() {
  return (
    <section
      className={`${s.root} ${serif.variable} ${hand.variable}`}
      aria-labelledby="letter-title"
    >
      <div className={s.stage}>
        <div className={`${s.sheet} ${s.left}`}>
          <span>Beeswax, cotton, time</span>
        </div>
        <div className={`${s.sheet} ${s.right}`}>
          <span>Poured on Thursdays</span>
        </div>
        <div className={`${s.sheet} ${s.under}`}>
          <span>Aarhus, since 2014</span>
        </div>
        <div className={`${s.sheet} ${s.over}`}>
          <strong>Tarnow</strong>
        </div>

        <Letter
          monogram="T"
          signature="Liv Tarnow"
          top={
            <>
              <h2 id="letter-title" className={s.title}>
                A note from the founder
              </h2>
              <p>Dear you,</p>
            </>
          }
          middle={
            <>
              <p>
                I started pouring candles because our flat had one window and a very long winter.
                The first forty were crooked. I gave them to the neighbours, and by morning the
                whole stairwell smelled of honey.
              </p>
              <p>
                That is still the idea. Beeswax, a cotton wick, and enough time for both to set. We
                have tried to speed it up. It always shows.
              </p>
            </>
          }
          bottom={
            <p>
              If one of ours burns badly, write to me. I read every letter, mostly by candlelight.
            </p>
          }
          post="Founder, Tarnow"
        />
      </div>
    </section>
  );
}
