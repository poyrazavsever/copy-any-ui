import { Hanken_Grotesk } from "next/font/google";
import { Room } from "./room";
import s from "./sunlit-speaker.module.css";

const sans = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-speaker" });

export default function SunlitSpeakerHero() {
  return (
    <section className={`${s.root} ${sans.variable}`}>
      <Room>
        <header className={s.bar}>
          <a href="#top" className={s.brand}>
            Ostrel
          </a>
          <a href="#listen" className={s.listen}>
            Come and listen
          </a>
        </header>
        <h1 className={s.title}>
          Loud as
          <br />
          late light
        </h1>
      </Room>
    </section>
  );
}
