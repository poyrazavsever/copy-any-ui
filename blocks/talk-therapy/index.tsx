import { Newsreader, Source_Sans_3 } from "next/font/google";
import type { CSSProperties } from "react";
import { Light } from "./light";
import { PeopleAndRequest } from "./request";
import s from "./talk-therapy.module.css";
import { Topics } from "./topics";

const serif = Newsreader({ subsets: ["latin"], axes: ["opsz"] });
const sans = Source_Sans_3({ subsets: ["latin"], weight: ["400", "600"] });

const theme = {
  "--page-bg": "#ffffff",
  "--page-soft": "#dfe7e0",
  "--page-soft-deep": "#c9d5cb",
  "--page-fg": "#3b2038",
  "--page-muted": "#665463",
  "--page-line": "#d5dcd5",
  "--page-accent": "#3b2038",
  "--page-accent-fg": "#f6f3f4",
  "--page-accent-muted": "#c9b6c6",
  "--page-accent-line": "#6a4a66",
  "--page-dusk": "rgba(38, 20, 36, 0.82)",
  "--page-sun": "#fff7ea",
  "--font-display": serif.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

const first = [
  {
    say: "You sit down.",
    text: "Two chairs, a window, a glass of water. If you come by phone or video, any quiet corner will do.",
  },
  {
    say: "You start anywhere.",
    text: "With today, with ten years ago, or with not knowing. We ask a question when it helps.",
  },
  {
    say: "We tell you what we think.",
    text: "Near the end we say honestly whether we are the right people, and who else could be.",
  },
  {
    say: "You go home and decide.",
    text: "Nobody asks for an answer at the door. A week is a good time to think about it.",
  },
];

const fees = [
  ["First talk", "60 minutes", "Free"],
  ["One person", "50 minutes", "£70"],
  ["Two people", "75 minutes", "£95"],
  ["Lower fee, six places", "50 minutes", "£40"],
];

export default function TalkTherapyPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <header className={s.header}>
        <a className={s.brand} href="#top">
          Linden Landing
        </a>
      </header>

      <main>
        <section className={s.hero}>
          {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
          <img
            src="/blocks/talk-therapy/wall.webp"
            alt="Bands of low sunlight across a stone wall with a long bench"
            width={2000}
            height={1150}
          />
          <Light />
          <div className={s.heroText}>
            <h1>An hour that belongs to you</h1>
            <p>
              <a href="#request">Ask for a first talk</a>
              <a href="#first">How it goes</a>
            </p>
          </div>
        </section>

        <section className={s.first} id="first" aria-labelledby="first-title">
          <h2 id="first-title">
            The first talk is free, takes an hour, and you do not have to prepare anything.
          </h2>
          <ol>
            {first.map((f) => (
              <li key={f.say}>
                <h3>{f.say}</h3>
                <p>{f.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={s.topics} aria-labelledby="topics-title">
          <h2 id="topics-title">What people come to talk about</h2>
          <Topics />
        </section>

        <PeopleAndRequest>
          <section className={s.fees} aria-labelledby="fees-title">
            <h2 id="fees-title">What it costs, and what happens if you cannot come</h2>
            <div>
              <table>
                <tbody>
                  {fees.map(([what, long, sum]) => (
                    <tr key={what}>
                      <th scope="row">{what}</th>
                      <td>{long}</td>
                      <td>{sum}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p>
                You pay after each talk, by card or transfer. There is no package and no minimum.
                The lower fee is for anyone who needs it. We do not ask for proof.
              </p>
              <p>
                Move or cancel up to 48 hours before and it costs nothing. Later than that we ask
                for half. If you are ill, tell us, and we forget about it.
              </p>
            </div>
          </section>

          <section className={s.room} aria-labelledby="room-title">
            <h2 id="room-title">
              What you say stays in the room.{" "}
              <span>
                We speak to somebody else without your consent only if a life is in danger or the
                law requires it, and we tell you first whenever we can.
              </span>
            </h2>
          </section>
        </PeopleAndRequest>
      </main>

      <footer className={s.footer}>
        <p>
          Linden Landing, talking therapy
          <br />9 Linden Landing, first floor, Durham
        </p>
        <p>
          <a href="tel:+441632960745">01632 960745</a>
          <a href="mailto:hello@lindenlanding.example">hello@lindenlanding.example</a>
        </p>
        <p>Monday to Friday, 9.00 to 19.00. In an emergency, call your local emergency number.</p>
      </footer>
    </div>
  );
}
