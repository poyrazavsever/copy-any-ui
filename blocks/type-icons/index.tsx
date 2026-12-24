import { Albert_Sans } from "next/font/google";
import { Headline } from "./headline";
import s from "./type-icons.module.css";

const sans = Albert_Sans({ subsets: ["latin"], variable: "--font-toys" });

export default function TypeIconsHero() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <a href="#home" className={s.brand}>
        Vitrine
      </a>
      <nav className={s.nav} aria-label="Main">
        <a href="#work">Work</a>
        <a href="#studio">Studio</a>
        <a href="#touring">On tour</a>
        <a href="#contact">Contact</a>
      </nav>
      <p className={s.where}>
        <a href="mailto:hello@vitrine.example">hello@vitrine.example</a>
        <span>Porto, Portugal</span>
      </p>
      <p className={s.about}>
        Vitrine is a studio of nine. We build shows for museums, libraries and one lighthouse.
      </p>
      <h1 className={s.srOnly}>We design lovely exhibitions for people.</h1>
      <Headline />
    </main>
  );
}
