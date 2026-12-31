import { Schibsted_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./meeting-notes.module.css";
import { Prices } from "./prices";
import { Start } from "./start";
import { Talk } from "./talk";
import { Week } from "./week";

const grotesk = Schibsted_Grotesk({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });

const theme = {
  "--page-bg": "#e9f1f3",
  "--page-paper": "#fbfdfe",
  "--page-fg": "#0d3830",
  "--page-muted": "#4a665f",
  "--page-line": "#c9d9da",
  "--page-accent": "#0d3830",
  "--page-accent-fg": "#f4fbfd",
  "--page-marker": "#9fdcff",
  "--page-marker-soft": "#d3efff",
  "--page-deep-line": "#2b574d",
  "--page-deep-muted": "#b5cfc9",
  "--font-display": grotesk.style.fontFamily,
  "--font-body": grotesk.style.fontFamily,
} as CSSProperties;

const steps = [
  {
    at: "9.58",
    title: "It asks to come in",
    text: "Keepsaid joins from your calendar two minutes early, under its own name. Everyone sees it, and anyone can send it out.",
  },
  {
    at: "10.00",
    title: "It listens and says nothing",
    text: "No camera, no chat messages, no pop-ups. In a room without a call, a phone on the table does the same job.",
  },
  {
    at: "10.19",
    title: "The notes are there",
    text: "About a minute after goodbye. Each note keeps a link to the sentence it came from, so you can check it.",
  },
];

const kept = [
  ["Video", "Never recorded", "Nobody", "0 days"],
  ["Sound", "To write the transcript", "Nobody", "Deleted after 24 hours"],
  [
    "Transcript",
    "To show where a note comes from",
    "People in the meeting",
    "90 days, or less if you choose",
  ],
  ["Notes", "Because you want them", "People you share them with", "Until you delete them"],
  ["Email address", "To sign you in", "Your team", "Until you close the account"],
];

const questions = [
  {
    q: "Do I have to tell people it is there?",
    a: "Yes, please do. It shows its name in the call and says hello in the invitation, but asking first is good manners, and in many places it is the law.",
  },
  {
    q: "What if a note is wrong?",
    a: "Click it, read the line it came from and change it. Names, numbers and thick accents are where mistakes happen most, so give those a look.",
  },
  {
    q: "Which languages does it understand?",
    a: "English, Spanish, French, German, Dutch and Turkish. If people switch in the middle of a sentence, it follows, but it is slower.",
  },
  {
    q: "Do you train anything on our meetings?",
    a: "No. What you say is used to write your notes and for nothing else.",
  },
];

export default function MeetingNotesPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <header className={s.header}>
        <a className={s.brand} href="#top">
          Keepsaid
        </a>
        <nav aria-label="Main">
          <a href="#joins">How it joins</a>
          <a href="#keeps">Privacy</a>
          <a href="#prices">Prices</a>
        </nav>
      </header>

      <main>
        <div className={s.hero}>
          <div className={s.pitch}>
            <h1>You talk. The notes are already written.</h1>
            <p>
              Keepsaid sits in on your meetings and writes down what matters. Every note stays tied
              to the words it came from. Click a line and see.
            </p>
            <a className={s.main} href="#start">
              Start free
            </a>
          </div>
          <Talk />
        </div>

        <section className={s.joins} id="joins" aria-labelledby="joins-title">
          <h2 id="joins-title">A guest who arrives early and never interrupts</h2>
          <ol>
            {steps.map((step) => (
              <li key={step.at}>
                <time>{step.at}</time>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <Week />

        <section className={s.keeps} id="keeps" aria-labelledby="keeps-title">
          <div>
            <h2 id="keeps-title">What we keep, and when it goes</h2>
            <p>
              Five things, one table, no small print. You can delete any meeting yourself, and then
              it is gone from our side within a day.
            </p>
          </div>
          <table>
            <thead>
              <tr>
                <th scope="col">What</th>
                <th scope="col">Why</th>
                <th scope="col">Who can see it</th>
                <th scope="col">How long</th>
              </tr>
            </thead>
            <tbody>
              {kept.map(([what, why, who, long]) => (
                <tr key={what}>
                  <th scope="row">{what}</th>
                  <td data-label="Why">{why}</td>
                  <td data-label="Who can see it">{who}</td>
                  <td data-label="How long">{long}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <Prices />

        <section className={s.questions} aria-labelledby="questions-title">
          <h2 id="questions-title">Fair questions</h2>
          <div>
            {questions.map((item, i) => (
              <details key={item.q} open={i === 0} name="keepsaid-questions">
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className={s.start} id="start" aria-labelledby="start-title">
          <h2 id="start-title">
            Bring it to your <span>next meeting</span>
          </h2>
          <Start />
        </section>
      </main>

      <footer className={s.footer}>
        <p>Keepsaid, 8 Orchard Wynd, Bristol</p>
        <p>
          <a href="mailto:hello@keepsaid.example">hello@keepsaid.example</a>
        </p>
        <a href="#top">Back to the top</a>
      </footer>
    </div>
  );
}
