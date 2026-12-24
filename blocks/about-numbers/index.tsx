import { ArrowUpRight } from "lucide-react";
import { Montserrat } from "next/font/google";
import s from "./about-numbers.module.css";
import { Drawers } from "./drawers";

const sans = Montserrat({ subsets: ["latin"], variable: "--font-kerf" });

/** One loop of a grease pencil, begun and finished a little apart. `wide` is its width at 100 high. */
function Loop({ wide }: { wide: number }) {
  const x = (n: number) => Math.round(n * wide);
  return (
    <svg className={s.loop} viewBox={`0 0 ${wide} 100`} aria-hidden="true">
      <path
        pathLength={1}
        d={`M${x(0.93)} 25C${x(0.78)} 4 ${x(0.42)}-4 ${x(0.2)} 11 ${x(0.057)} 21 ${x(-0.01)} 41 ${x(0.017)} 60c${x(0.036)} 26 ${x(0.316)} 36 ${x(0.55)} 31 ${x(0.217)}-4 ${x(0.41)}-22 ${x(0.417)}-49 ${x(0.003)}-15-${x(0.067)}-27-${x(0.173)}-34`}
      />
    </svg>
  );
}

export default function AboutNumbersPage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <header className={s.top}>
        <a className={s.brand} href="#top">
          <svg viewBox="0 0 26 26" aria-hidden="true">
            <path d="M2 2v22M7 13 24 2M7 13l17 11" />
          </svg>
          Kerf
        </a>
        <nav aria-label="Main">
          <a href="#workshop" aria-current="page">
            Workshop
          </a>
          <a href="#visit">Visit</a>
        </nav>
      </header>

      <h1 className={s.title}>
        We print, paint <br />
        and{" "}
        <span className={s.lit}>
          light up
          <Loop wide={412} />
        </span>{" "}
        words <br />
        for a living
      </h1>

      <Drawers />

      <footer className={s.end} id="visit">
        <a className={s.bring} href="mailto:hello@kerf.example">
          <span>
            Bring us a word
            <Loop wide={770} />
          </span>
          <ArrowUpRight strokeWidth={1} aria-hidden="true" />
        </a>
        <address>
          <p>
            Kerf Print & Sign
            <br />
            Unit 6, Tallow Yard, Bristol
          </p>
          <p>
            Tuesday to Saturday
            <br />9 to 5, kettle on at 11
          </p>
          <p>
            <a href="mailto:hello@kerf.example">hello@kerf.example</a>
          </p>
        </address>
      </footer>
    </main>
  );
}
