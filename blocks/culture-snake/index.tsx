import { ArrowUpRight } from "lucide-react";
import { Hanken_Grotesk, Playfair } from "next/font/google";
import s from "./culture-snake.module.css";
import { Ribbon } from "./ribbon";

const sans = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-snake-body" });
const serif = Playfair({
  subsets: ["latin"],
  style: "italic",
  axes: ["opsz", "wdth"],
  variable: "--font-snake-serif",
});

export default function CultureSnakeHero() {
  return (
    <main className={`${s.root} ${sans.variable} ${serif.variable}`}>
      <header className={s.head}>
        <a href="#top" className={s.brand}>
          <svg viewBox="0 0 30 26" aria-hidden="true">
            <path d="M3 25V12.5a9.5 9.5 0 0 1 19 0" />
            <path d="M14.5 25V14.5a6 6 0 0 1 12 0V25" />
          </svg>
          Hearsay
        </a>
        <nav aria-label="Main">
          <a href="#stories">Stories</a>
          <a href="#archive">Archive</a>
          <a href="#shop">Shop</a>
          <a href="#about">About</a>
        </nav>
        <a href="#subscribe" className={s.solid}>
          Subscribe
          <ArrowUpRight aria-hidden="true" />
        </a>
      </header>

      <Ribbon>
        <h1 className={s.title}>
          <span data-line="1">
            <span>Follow</span> <span data-below="">the</span>
          </span>{" "}
          <em>rumour</em>{" "}
          <span data-line="3">
            <span>until</span> <span data-below="">it’s</span> <span data-last="">news.</span>
          </span>
        </h1>
      </Ribbon>

      <div className={s.foot}>
        <p>A weekly about how stories start, who carries them and what they turn into.</p>
        <div className={s.actions}>
          <a href="#issue" className={s.solid}>
            Read this week
            <ArrowUpRight aria-hidden="true" />
          </a>
          <a href="#post" className={s.open}>
            Get it by post
            <ArrowUpRight aria-hidden="true" />
          </a>
        </div>
      </div>
      <p className={s.side}>Issue 31, out on Thursday</p>
    </main>
  );
}
