import { Figtree } from "next/font/google";
import s from "./little-crew.module.css";
import { Stage } from "./stage";

const sans = Figtree({ subsets: ["latin"], variable: "--font-crew" });

export default function LittleCrewHero() {
  return (
    <section className={`${s.root} ${sans.variable}`} aria-labelledby="crew-title">
      <header className={s.nav}>
        <a href="#crew" className={s.brand}>
          <svg viewBox="0 0 34 24" aria-hidden="true">
            <rect x="0" y="9" width="14" height="15" rx="6" fill="var(--sec-rusk)" />
            <rect x="11" y="0" width="11" height="24" rx="5.5" fill="var(--sec-kobb)" />
            <circle cx="27" cy="17" r="7" fill="var(--sec-pip)" />
          </svg>
          Handful
        </a>
        <nav aria-label="Main">
          <a href="#how">How they work</a>
          <a href="#price">What they cost</a>
        </nav>
        <a href="#hire" className={s.hire}>
          Hire the crew
        </a>
      </header>
      <div className={s.head} id="crew">
        <h1 id="crew-title">
          Five small helpers. <span>One tidy inbox.</span>
        </h1>
        <p>They read your mail, sort it and draft the replies. You press send.</p>
      </div>
      <Stage />
    </section>
  );
}
