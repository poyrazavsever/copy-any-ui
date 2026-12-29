import { Newsreader, Source_Sans_3 } from "next/font/google";
import type { CSSProperties } from "react";
import { CallBack } from "./call";
import { Costs } from "./costs";
import { GROUPS, HOUSE, PHONE, TEL, WAYS } from "./data";
import { FirstSteps } from "./first-steps";
import s from "./funeral-home.module.css";
import { Papers } from "./papers";
import { Planner } from "./planner";
import { Scene } from "./scene";

const display = Newsreader({ subsets: ["latin"], axes: ["opsz"] });
const body = Source_Sans_3({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#f6f9f8",
  "--sec-fg": "#12383e",
  "--sec-muted": "#3d5a60",
  "--sec-accent": "#174a51",
  "--sec-accent-fg": "#ffffff",
  "--sec-mist": "#d9e3e8",
  "--sec-line": "#b5c6cb",
  "--sec-field": "#6d878c",
  "--sec-sky": "#bccbd5",
  "--sec-sky-low": "#dce5e8",
  "--sec-day": "#dfeaef",
  "--sec-day-low": "#fbf7e6",
  "--sec-sun": "#f4cd62",
  "--sec-sea": "#123d44",
  "--sec-sea-day": "#246068",
  "--sec-land": "#5f838a",
  "--sec-on-sea": "#cfdfe0",
  "--sec-error": "#93301f",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function FuneralHomePage() {
  return (
    <div className={s.root} id="top" style={theme}>
      <header className={s.header}>
        <a className={s.brand} href="#top">
          {HOUSE}
          <span>Funeral directors in Kestlewick</span>
        </a>
        <nav aria-label="Page">
          <a href="#costs">Costs</a>
          <a href="#ceremony">Ceremony</a>
          <a href="#papers">Paperwork</a>
          <a href="#support">Support</a>
          <a href="#visit">Visiting</a>
        </nav>
        <a className={s.headCall} href={TEL}>
          {PHONE}
        </a>
      </header>

      <main>
        <FirstSteps />

        <section aria-labelledby="costs-title" className={s.money} id="costs">
          <div className={s.moneyHead}>
            <h2 id="costs-title">What it costs</h2>
            <p>
              Three funerals, added up in full. Part of every bill goes to other people. We pass
              those fees on exactly as we receive them.
            </p>
          </div>
          <Costs />
          <div className={s.moneyNotes}>
            <p>
              <b>Not in these sums:</b> flowers, cars for the family, a newspaper notice, a
              headstone and copies of the death certificate. You get the full price in writing
              before you agree to anything.
            </p>
            <p>
              <b>If money is short, say so early.</b> People who receive certain benefits can apply
              for a government Funeral Expenses Payment. We help with the form, and we can talk
              about paying in parts.
            </p>
          </div>
        </section>

        <section aria-labelledby="ways-title" className={s.ways}>
          <h2 id="ways-title">Ways to say goodbye</h2>
          <dl>
            {WAYS.map((w) => (
              <div key={w.name}>
                <dt>{w.name}</dt>
                <dd>{w.text}</dd>
              </div>
            ))}
          </dl>
          <p className={s.faiths}>
            We work with people of every faith and of none. If the funeral must be soon, or if
            washing and dressing follow a custom, tell us in the first call and we begin with that.
          </p>
        </section>

        <Scene
          className={s.pause}
          from={0.4}
          headland
          sea={null}
          sky={<p>Very little has to be decided today.</p>}
          to={0.75}
        />

        <section aria-labelledby="ceremony-title" className={s.ceremony} id="ceremony">
          <div className={s.planHead}>
            <h2 id="ceremony-title">Plan a ceremony on one page</h2>
            <p>
              Fill in what you know and leave the rest. Print it, pass it round the family, and
              bring it when we meet.
            </p>
          </div>
          <Planner />
        </section>

        <section aria-labelledby="papers-title" className={s.paperwork} id="papers">
          <div className={s.paperHead}>
            <h2 id="papers-title">The paperwork, in order</h2>
            <p>
              This is the usual order in England and Wales. Scotland and Northern Ireland have their
              own rules, and we can explain those too.
            </p>
          </div>
          <Papers />
        </section>

        <section aria-labelledby="people-title" className={s.people}>
          <h2 id="people-title">Who you will meet</h2>
          <p>
            <b>Rosalind Averill</b> sits down with you and makes the arrangements.{" "}
            <b>Haruto Nakata</b> looks after the person who has died. <b>Beatriz Falcão</b> speaks
            to the crematorium, the council and the registrar. <b>Owen Prydderch</b> drives the
            hearse and leads the bearers. And if you call at three in the morning, it is{" "}
            <b>Samira Haddad</b> who picks up.
          </p>
        </section>

        <section aria-labelledby="support-title" className={s.support} id="support">
          <div>
            <h2 id="support-title">You do not have to do this alone</h2>
            <p>
              Four groups meet every week at our house. They are free, and open to everyone, whoever
              arranged the funeral. You do not need to book.
            </p>
            <p>
              If you are worried about your own safety, call 999, or call 111 and choose the mental
              health option.
            </p>
          </div>
          <ul>
            {GROUPS.map((g) => (
              <li key={g.day}>
                <h3>{g.name}</h3>
                <p className={s.when}>
                  {g.day}, {g.time}
                </p>
                <p>{g.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <Scene
          className={s.visit}
          from={0.7}
          headland
          sea={
            <footer className={s.footer}>
              <p>{HOUSE}</p>
              <p>
                <a href={TEL}>{PHONE}</a>
                <a href="mailto:house@averillnakata.example">house@averillnakata.example</a>
              </p>
              <a href="#top">Back to the first steps</a>
            </footer>
          }
          sky={
            <section aria-labelledby="visit-title" className={s.visiting} id="visit">
              <div>
                <h2 id="visit-title">Come in, or we come to you</h2>
                <address>
                  22 Low Harbour Road
                  <br />
                  Kestlewick
                </address>
                <dl>
                  <div>
                    <dt>Monday to Friday</dt>
                    <dd>9:00 to 17:00</dd>
                  </div>
                  <div>
                    <dt>Saturday</dt>
                    <dd>10:00 to 14:00</dd>
                  </div>
                  <div>
                    <dt>Telephone</dt>
                    <dd>Always</dd>
                  </div>
                </dl>
                <p>
                  To spend time with the person in our care, call first so that we can prepare the
                  room. Evenings are possible. The side door has no step, and you can park behind
                  the house.
                </p>
              </div>
              <CallBack />
            </section>
          }
          to={1}
        />
      </main>
    </div>
  );
}
