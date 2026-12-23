import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import { Door } from "./door";
import { Envelope, Key, Sheet } from "./icons";
import { Nav } from "./nav";
import { Office } from "./office";
import { Price } from "./price";
import s from "./saas.module.css";
import { SignUp } from "./sign-up";

export const metadata: Metadata = { title: "Gatepost · Landing pages" };

const sans = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-gatepost" });

const gone = [
  {
    icon: <Sheet />,
    what: "members_FINAL_3.xls",
    text: "One list, always the current one. Members correct their own phone number, and you see who changed what.",
  },
  {
    icon: <Envelope />,
    what: "The envelope of subs",
    text: "Dues go out by card or bank transfer on the day you pick. Whoever forgets gets a friendly nudge on day five and another on day twelve, so you never have to bring it up at the bar.",
  },
  {
    icon: <Key />,
    what: "The key under the pot",
    text: "Everyone has their own door code. It stops working the day they leave the club.",
  },
];

const questions = [
  {
    q: "Our treasurer does not like computers",
    a: "Then the treasurer gets a letter. Gatepost can print the month on one page: who paid, who did not, what is in the bank.",
  },
  {
    q: "Can we bring our old list?",
    a: "Send it as it is, in whatever state. A person on our side cleans it up and has it back to you in two working days.",
  },
  {
    q: "Which locks does it open?",
    a: "Any keypad or strike lock with a 12 volt relay. We post you the small box that goes in between for £60, once.",
  },
  {
    q: "What if we stop?",
    a: "You download the list and the ledger, and we delete our copy after thirty days. There is no notice period.",
  },
];

export default function SaasPage() {
  return (
    <div className={`${s.root} ${sans.variable}`} id="top">
      <div className={s.sun} aria-hidden="true" />
      <header className={s.bar}>
        <a href="#top" className={s.logo}>
          <svg viewBox="0 0 34 34" width="34" height="34" aria-hidden="true">
            <path
              d="M6 32V9l5-6 5 6v23M24 32V13M16 14h16M16 24h16"
              fill="none"
              stroke="currentColor"
              strokeWidth="3.4"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          </svg>
          Gatepost
        </a>
        <Nav />
      </header>

      <main>
        <section className={s.hero}>
          <div className={s.heroText}>
            <h1>One desk for the whole club</h1>
            <p>
              Members, dues, messages and the front door. Gatepost runs the paperwork of a{" "}
              <strong className={s.circled}>
                rowing club
                <svg viewBox="0 0 120 40" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M68 4C32 1 4 8 4 20s28 17 60 16 53-8 52-18S84 3 44 6" />
                </svg>
              </strong>
              , a <strong className={s.underlined}>choir</strong> or an{" "}
              <strong className={s.underlined}>allotment</strong> while you do the fun part.
            </p>
            <div className={s.actions}>
              <a href="#start" className={s.button}>
                Try it free
              </a>
              <a href="#office" className={s.link}>
                What does it replace? <ArrowRight aria-hidden="true" />
              </a>
            </div>
          </div>
          <SignUp />
        </section>

        <section className={s.gone} aria-labelledby="gone-title">
          <h2 id="gone-title">Three things you can throw out on Monday</h2>
          <ul>
            {gone.map((g) => (
              <li key={g.what}>
                <h3>
                  {g.icon}
                  <span>{g.what}</span>
                </h3>
                <p>{g.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <Office />
        <Price />

        <section className={s.questions} id="questions" aria-labelledby="questions-title">
          <h2 id="questions-title">What secretaries ask us first</h2>
          <div>
            {questions.map((x, i) => (
              <details key={x.q} name="gatepost-questions" open={i === 0}>
                <summary>
                  {x.q}
                  <i aria-hidden="true" />
                </summary>
                <p>{x.a}</p>
              </details>
            ))}
          </div>
        </section>

        <Door />
      </main>

      <footer className={s.footer}>
        <p>
          Gatepost Ltd, 4 Mill Lane, Lewes BN7 2AZ
          <br />
          Phone 01273 555 018, weekdays 9 to 5
        </p>
        <nav aria-label="Footer">
          <a href="#office">Why</a>
          <a href="#price">Price</a>
          <a href="#questions">Questions</a>
          <a href="mailto:hello@gatepost.example">hello@gatepost.example</a>
        </nav>
      </footer>
    </div>
  );
}
