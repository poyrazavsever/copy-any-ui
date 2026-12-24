import { Plus } from "lucide-react";
import { Onest } from "next/font/google";
import { Counter } from "./counter";
import s from "./pricing-tickets.module.css";
import { Offcuts } from "./ticket";

const sans = Onest({ subsets: ["latin"], variable: "--font-tickets" });

const links = ["Speakers", "Programme", "Tickets", "Getting there"];

const questions = [
  {
    q: "Can I decide on the day later?",
    a: "Yes. A Daylight pass works on Saturday or on Sunday. Just turn up, we scan it once.",
  },
  {
    q: "What if I can't come after all?",
    a: "Until 30 April you get everything back. After that, send your ticket to somebody else: change the name on it as often as you like, it costs nothing.",
  },
  {
    q: "How do I choose a workshop?",
    a: "We mail the list of eight in March. People with a Workshop pass pick in the order they bought. Every bench has twelve places and there are 96 passes, so nobody is left out.",
  },
  {
    q: "Is the shed easy to get around?",
    a: "It is one level, with wide doors and a quiet room. Helpers and carers come in free. Write to us and we save you a parking space at the door.",
  },
];

export default function PricingTicketsPage() {
  return (
    <div className={`${s.root} ${sans.variable}`} id="top">
      <header className={s.head}>
        <a href="#top" className={s.brand}>
          <Offcuts className={s.brandMark} />
          offcut 2027
        </a>
        <nav aria-label="Main">
          {links.map((l) => (
            <a
              key={l}
              href={`#${l.toLowerCase().replaceAll(" ", "-")}`}
              aria-current={l === "Tickets" ? "page" : undefined}
            >
              {l}
            </a>
          ))}
        </nav>
        <p>15 and 16 May, Ghent</p>
      </header>

      <main>
        <h1 className={s.title}>
          Two days of making. <span>Pick your ticket.</span>
        </h1>
        <Counter />
        <section className={s.ask} aria-labelledby="ask">
          <h2 id="ask">Before you buy</h2>
          <div>
            {questions.map((item, i) => (
              <details key={item.q} name="ask" open={i === 0}>
                <summary>
                  {item.q}
                  <Plus aria-hidden="true" />
                </summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className={s.foot}>
        <p>See you at the shed.</p>
        <address>
          The Tram Shed, Dok Noord 9, Ghent
          <br />
          <a href="mailto:hello@offcut.example">hello@offcut.example</a>
        </address>
      </footer>
    </div>
  );
}
