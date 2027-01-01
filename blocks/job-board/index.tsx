import { Golos_Text } from "next/font/google";
import type { CSSProperties } from "react";
import { Board } from "./board";
import s from "./job-board.module.css";
import { JOBS, pounds } from "./jobs";

const golos = Golos_Text({ subsets: ["latin"], weight: ["400", "500", "600", "800"] });

const theme = {
  "--sec-bg": "#eeebe7",
  "--sec-fg": "#14251e",
  "--sec-muted": "#55615b",
  "--sec-accent": "#ff4d94",
  "--sec-accent-fg": "#14251e",
  "--sec-card": "#ffffff",
  "--sec-hit": "#ffe63d",
  "--sec-line": "#d3cfc9",
  "--sec-cell": "#dcd8d2",
  "--sec-dim": "#2f4239",
  "--sec-miss": "#8ea096",
  "--font-display": golos.style.fontFamily,
  "--font-body": golos.style.fontFamily,
} as CSSProperties;

const pays = JOBS.map((j) => j.pay);
const HOURS = JOBS.reduce((a, j) => a + j.hours, 0);
const CLOSE = JOBS.filter((j) => j.km <= 3).length;
const EVENINGS = JOBS.filter((j) => j.blocks.some((b) => b % 3 === 2)).length;

const QUESTIONS = [
  ["Do I need an account?", "No. Paint, look, send. Saved jobs stay as long as this page is open."],
  [
    "Does it cost me anything?",
    "Never. The shops and workshops pay for their adverts, people looking for work do not.",
  ],
  [
    "Who sees my number?",
    "Only the one place you send it to. We delete the note after thirty days.",
  ],
  [
    "Nothing fits my week. Now what?",
    "Save a job that fits in part and ask. Many places move an hour or two for the right person.",
  ],
];

export default function JobBoardPage() {
  return (
    <div className={s.root} style={theme}>
      <header className={s.header}>
        <a className={s.brand} href="#top">
          Halfmile
        </a>
        <nav aria-label="Main">
          <a href="#check">How we check</a>
          <a href="#employers">For employers</a>
          <a href="#questions">Questions</a>
        </nav>
      </header>

      <main>
        <Board />

        <section className={s.numbers} aria-labelledby="numbers-title">
          <h2 id="numbers-title" className={s.hidden}>
            This week in numbers
          </h2>
          <p>
            <b>{JOBS.length} jobs</b> in Aldersyke this week, <b>{CLOSE} of them</b> within three
            kilometres of the square. Together <b>{HOURS} hours</b> of work, paid from{" "}
            <b>{pounds(Math.min(...pays))}</b> to <b>{pounds(Math.max(...pays))}</b> an hour.{" "}
            <b>{EVENINGS} have evenings</b> in them.
          </p>
        </section>

        <section className={s.check} id="check" aria-labelledby="check-title">
          <div>
            <h2 id="check-title">We read every advert with a pencil</h2>
            <p>
              Somebody rings back about each one before it goes up. No pay, no hours, no advert.
              This is one from last week, before and after.
            </p>
          </div>
          <div className={s.sheet}>
            <p>
              <del>Young dynamic</del> <ins>Baker&apos;s</ins> assistant wanted
            </p>
            <p>
              <del>Competitive pay</del> <ins>£13.40 an hour</ins>
            </p>
            <p>
              <del>Flexible hours</del> <ins>Tuesday to Saturday, 5:00 to 11:00</ins>
            </p>
            <p>
              <del>Must cope with pressure</del> <ins>You work with two others</ins>
            </p>
          </div>
        </section>

        <section className={s.found} aria-labelledby="found-title">
          <h2 id="found-title">Found here</h2>
          <blockquote>
            <p>
              I had mornings until the school bell and nothing else. Five blocks a week, and the
              dentist round the corner said yes.
            </p>
            <footer>Oluchi, reception, since October</footer>
          </blockquote>
          <blockquote>
            <p>
              I saw the pay before I saw the job title. That saved me three phone calls and one bad
              interview.
            </p>
            <footer>Stellan, bus driver, since January</footer>
          </blockquote>
        </section>

        <section className={s.employers} id="employers" aria-labelledby="employers-title">
          <h2 id="employers-title">£45 puts a job here for 30 days</h2>
          <div>
            <p>
              One price for a bakery and for a bus company. You write five lines, we ring you and
              put it up the same day. If nobody suitable writes, the next 30 days are free.
            </p>
            <a href="mailto:adverts@halfmile.example">Send your five lines</a>
          </div>
        </section>

        <section className={s.questions} id="questions" aria-labelledby="questions-title">
          <h2 id="questions-title">Questions</h2>
          <div>
            {QUESTIONS.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className={s.footer}>
        <p>Halfmile, the job board of Aldersyke. 3 Lamb Court, above the key cutter.</p>
        <a href="tel:01632960571">01632 960571</a>
      </footer>
    </div>
  );
}
