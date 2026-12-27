import { Gloock, Wix_Madefor_Text } from "next/font/google";
import type { CSSProperties } from "react";
import { Concert } from "./concert";
import { Header } from "./header";
import { Hero } from "./hero";
import { Instruments } from "./instruments";
import s from "./music-school.module.css";
import { Prices } from "./prices";
import { SchoolProvider } from "./state";
import { Teachers } from "./teachers";
import { Timetable } from "./timetable";

const display = Gloock({ subsets: ["latin"], weight: "400" });
const body = Wix_Madefor_Text({ subsets: ["latin"] });

const theme = {
  "--page-bg": "#d3c4f3",
  "--page-fg": "#12352a",
  "--page-muted": "#3f5750",
  "--page-accent": "#ffb021",
  "--page-accent-fg": "#12352a",
  "--page-paper": "#fdfcf9",
  "--page-paper-shade": "#e6e1ea",
  "--page-lilac-light": "#e8dffa",
  "--page-lilac-deep": "#a78fdb",
  "--page-green": "#12352a",
  "--page-green-light": "#1e4c3d",
  "--page-green-fg": "#f4effd",
  "--page-green-muted": "#b9c9c3",
  "--page-rust": "#e2673a",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const questions = [
  {
    q: "Do I need an instrument at home?",
    a: "Not for the trial. After that yes, and hiring one from us is the cheap way to find out whether you like it. You can hand it back after any month.",
  },
  {
    q: "How much practice is enough?",
    a: "Ten minutes a day beats an hour on Sunday. For a five year old, one tune before supper is plenty.",
  },
  {
    q: "Am I too old to start?",
    a: "No. Our oldest beginner was seventy-eight and wanted the trumpet. Grown-ups are the ones who actually practise.",
  },
  {
    q: "What if we miss a lesson?",
    a: "Tell us by noon the day before and we find you another half hour. Later than that, the lesson is gone, but the teacher still has to eat.",
  },
  {
    q: "Are there exams?",
    a: "Only if you ask for one. Most people play in the spring concert instead, which is scarier and has cake.",
  },
];

export default function MusicSchoolPage() {
  return (
    <SchoolProvider>
      <div className={s.root} style={theme} id="top">
        <Header />
        <main>
          <Hero />
          <Instruments />
          <Teachers />
          <Timetable />
          <Prices />
          <Concert />
          <section className={s.questions} id="questions" aria-labelledby="questions-title">
            <h2 id="questions-title">Asked on the stairs</h2>
            <div>
              {questions.map((x, i) => (
                <details key={x.q} name="questions" open={i === 0}>
                  <summary>{x.q}</summary>
                  <p>{x.a}</p>
                </details>
              ))}
            </div>
          </section>
        </main>
        <footer className={s.visit} id="visit">
          <div className={s.tail} aria-hidden="true" />
          <h2>Follow the noise to the second floor</h2>
          <div className={s.visitRow}>
            <address>
              4 Lefthand Lane, Ludlow
              <br />
              The door under the big window
            </address>
            <p>
              Monday to Friday, 13:30 to 20:00
              <br />
              Saturday, 13:30 to 18:00
            </p>
            <p>
              <a href="tel:+441632960177">01632 960177</a>
              <br />
              <a href="mailto:stairs@lefthandlane.example">stairs@lefthandlane.example</a>
            </p>
            <a href="#top">Back to the roll</a>
          </div>
        </footer>
      </div>
    </SchoolProvider>
  );
}
