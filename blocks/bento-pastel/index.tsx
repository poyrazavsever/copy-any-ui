import { Gloock, Red_Hat_Text } from "next/font/google";
import { Arts } from "./art";
import s from "./bento-pastel.module.css";
import { Kit } from "./kit";

const serif = Gloock({ subsets: ["latin"], weight: "400", variable: "--font-pastel-display" });
const sans = Red_Hat_Text({ subsets: ["latin"], variable: "--font-pastel-body" });

export default function BentoPastelPage() {
  return (
    <main className={`${s.root} ${serif.variable} ${sans.variable}`}>
      <Arts />
      <header className={s.head}>
        <a href="#top" className={s.brand}>
          <svg viewBox="0 0 28 28" aria-hidden="true">
            <path d="M3 9.5 14 3l11 6.5V23a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
            <path d="m3.5 10 10.500 8 10.500-8" />
          </svg>
          Tuppence
        </a>
        <h1>Cards that end up on the fridge</h1>
        <a href="#make" className={s.start}>
          Make a card
        </a>
      </header>
      <Kit />
    </main>
  );
}
