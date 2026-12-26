import { Figtree, Gabarito } from "next/font/google";
import type { CSSProperties } from "react";
import { Day } from "./day-path";
import { Fees } from "./fees";
import { Header } from "./header";
import { Hero } from "./hero";
import s from "./kindergarten.module.css";
import { Rooms } from "./room-table";
import { Visit } from "./visit";

const display = Gabarito({ subsets: ["latin"], weight: ["500", "600"] });
const body = Figtree({ subsets: ["latin"], weight: ["400", "500", "600"] });

const theme = {
  "--page-bg": "#ffffff",
  "--page-fg": "#12382a",
  "--page-muted": "#4a655a",
  "--page-accent": "#12382a",
  "--page-accent-fg": "#ffffff",
  "--page-line": "#d5dfda",
  "--page-tint": "#eef4f1",
  "--page-red": "#e8371f",
  "--page-yellow": "#ffc421",
  "--page-blue": "#1f5fd6",
  "--page-green": "#1d9a57",
  "--page-maple": "#e8c795",
  "--page-shade": "#0c3324",
  "--page-deep": "#0f3d2b",
  "--page-soft-on-dark": "#bcd3c7",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const people = [
  ["Ines Falk", "Runs the house", "Has a second pair of boots in every room."],
  ["Bram Otte", "Cooks", "Soup on Mondays. This is not up for discussion."],
  ["Oda Lind", "The Nest", "Has sung the same lullaby since 2009. It still works."],
  ["Tomas Reyes", "Workshop", "Teaches hammering. Still has all ten fingers."],
  ["Yuki Arden", "Garden", "Named the pumpkin. Will not say after whom."],
];

const questions = [
  [
    "How do you settle a new child in?",
    "Slowly. For the first week you stay in the room, in the second you drink your coffee in the kitchen, and in the third you may go. Some need less, some need five weeks.",
  ],
  [
    "How many children for each adult?",
    "Four in the Nest, eight in the Big room. If somebody is ill, one of our two stand-ins comes, whom the children know by name.",
  ],
  [
    "What if my child does not nap?",
    "Then they do not nap. Everybody rests for half an hour with a book, after that the quiet room is open.",
  ],
  [
    "Can you cook around an allergy?",
    "Yes. Bram cooks one meal without nuts for the whole house every day, and a second pot for whatever your child cannot eat.",
  ],
  [
    "When are you closed?",
    "Six weeks a year: three in August, two over the new year and one in spring. You get the dates twelve months ahead.",
  ],
];

export default function KindergartenPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <Header />
      <main>
        <Hero />
        <Day />
        <Rooms />

        <section className={s.people} id="people" aria-labelledby="people-title">
          <h2 id="people-title">Nine grown-ups. These five are here every day.</h2>
          <ul>
            {people.map(([name, job, text], i) => (
              <li key={name} style={{ "--i": i } as CSSProperties}>
                <span className={s.figure}>
                  {/* biome-ignore lint/performance/noImgElement: one local webp, a fifth of it each */}
                  <img
                    src="/blocks/kindergarten/people.webp"
                    alt=""
                    width={2320}
                    height={663}
                    loading="lazy"
                  />
                </span>
                <h3>{name}</h3>
                <p>{job}</p>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <Fees />
        <Visit />

        <section className={s.questions} aria-labelledby="questions-title">
          <h2 id="questions-title">What parents ask at the door</h2>
          <div>
            {questions.map(([q, a], i) => (
              <details key={q} name="plank-questions" open={i === 0}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className={s.footer}>
        <h2>At five, everything goes back in the box</h2>
        <div className={s.contact}>
          <address>
            9 Sawmill Lane
            <br />
            behind the old timber yard
          </address>
          <p>
            <a href="tel:+441632960417">01632 960417</a>
            <br />
            <a href="mailto:hello@littleplank.example">hello@littleplank.example</a>
          </p>
          <p>
            Monday to Friday
            <br />
            7:30 to 17:00
          </p>
          <a href="#top">Take it out again</a>
        </div>
        {/* biome-ignore lint/performance/noImgElement: plain local webp */}
        <img
          src="/blocks/kindergarten/tray.webp"
          alt="All twenty blocks packed into a long wooden box"
          width={2320}
          height={440}
          loading="lazy"
        />
      </footer>
    </div>
  );
}
