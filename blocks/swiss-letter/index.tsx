import { Instrument_Sans } from "next/font/google";
import { Poster } from "./poster";
import s from "./swiss-letter.module.css";

const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-swiss" });

export default function SwissLetterHero() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <Poster />
    </main>
  );
}
