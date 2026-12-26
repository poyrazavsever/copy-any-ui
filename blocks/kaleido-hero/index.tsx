import { Hubot_Sans } from "next/font/google";
import { Kaleido } from "./kaleido";
import s from "./kaleido-hero.module.css";

const sans = Hubot_Sans({ subsets: ["latin"], axes: ["wdth"], variable: "--font-kaleido" });

export default function KaleidoHeroPage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <header className={s.nav}>
        <a href="#top" className={s.brand}>
          Ostrey Light Week
        </a>
        <nav aria-label="Main">
          <a href="#programme">Programme</a>
          <a href="#map">Map</a>
        </nav>
      </header>
      <Kaleido
        title={
          <>
            Turn <br />
            the dark <br />
            around
          </>
        }
      >
        <p>
          Forty works of light in the old harbour, 15 to 24 January. Walk in from dusk until eleven,
          free for everyone.
        </p>
      </Kaleido>
    </main>
  );
}
