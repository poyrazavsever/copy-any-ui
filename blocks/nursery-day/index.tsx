import { Andika, Mali } from "next/font/google";
import type { CSSProperties } from "react";
import { CoatSymbol } from "./coat";
import { clock, MENU, ROOMS, SETTLING } from "./data";
import { Day } from "./day";
import { Fees } from "./fees";
import s from "./nursery-day.module.css";
import { Header, Shell } from "./shell";
import { Visit } from "./visit";

const andika = Andika({ subsets: ["latin"], weight: ["400", "700"] });
const mali = Mali({ subsets: ["latin"], weight: "500" });

const theme = {
  "--page-bg": "#fcf9fc",
  "--page-fg": "#3b1736",
  "--page-muted": "#6b4a67",
  "--page-accent": "#3b1736",
  "--page-accent-fg": "#fff6ef",
  "--page-accent-deep": "#5a2b51",
  "--page-line": "#dccfdc",
  "--page-peach": "#ffbd98",
  "--page-peach-light": "#ffd9c2",
  "--page-blue": "#88a5de",
  "--page-blue-light": "#d4e3f9",
  "--page-field": "#ffffff",
  "--page-wood": "#d98a5f",
  "--page-wood-dark": "#b9663f",
  "--page-knob": "#fff0e4",
  "--page-floor": "#e08e65",
  "--page-coat": "#e8492f",
  "--font-display": andika.style.fontFamily,
  "--font-body": andika.style.fontFamily,
  "--font-hand": mali.style.fontFamily,
} as CSSProperties;

const HOME = [
  ["Sick or runny tummy", "until 48 hours after the last time"],
  ["High temperature", "until it is gone and they feel well"],
  ["Chickenpox", "until every spot has crusted over"],
];

const COME = [
  ["A cold or a cough", "if they are well enough to play"],
  ["Hand, foot and mouth", "if they feel well in themselves"],
  ["Head lice", "once you have started the combing"],
];

/** Every grown-up with the children they look after, drawn to count. */
function Figures({ adults, kids }: { adults: number; kids: number }) {
  return (
    <span className={s.figures} aria-hidden="true">
      {Array.from({ length: adults }, (_, a) => `team-${a}`).map((team) => (
        <span key={team}>
          <svg viewBox="0 0 40 120" aria-hidden="true">
            <use href="#nd-person" />
          </svg>
          {Array.from({ length: kids / adults }, (_, c) => `${team}-${c}`).map((child) => (
            <svg key={child} viewBox="0 0 40 120" aria-hidden="true">
              <use href="#nd-child" />
            </svg>
          ))}
        </span>
      ))}
    </span>
  );
}

function Rules({ title, rules }: { title: string; rules: string[][] }) {
  return (
    <div>
      <h3>{title}</h3>
      <dl>
        {rules.map(([what, rule]) => (
          <div key={what}>
            <dt>{what}</dt>
            <dd>{rule}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export default function NurseryDayPage() {
  return (
    <Shell>
      <div className={s.root} style={theme}>
        <CoatSymbol />
        <svg className={s.srOnly} aria-hidden="true">
          <symbol id="nd-person" viewBox="0 0 40 120">
            <circle cx="20" cy="13" r="12" />
            <path d="M4 48Q4 29 20 29T36 48V76H31V120H22V84H18V120H9V76H4Z" />
          </symbol>
          <symbol id="nd-child" viewBox="0 0 40 120">
            <circle cx="20" cy="69" r="12" />
            <path d="M7 98Q7 84 20 84T33 98V108H29V120H22V112H18V120H11V108H7Z" />
          </symbol>
        </svg>
        <Header />
        <main>
          <Day />

          <section className={s.rooms} id="rooms" aria-labelledby="nd-rooms">
            <h2 id="nd-rooms">Three rooms, 35 children, eight of us</h2>
            <ul>
              {ROOMS.map((r) => (
                <li key={r.id}>
                  <h3>
                    {r.name} <span>{r.age}</span>
                  </h3>
                  <Figures adults={r.adults} kids={r.children} />
                  <p>
                    One grown-up for {r.each}
                    <span>
                      {r.children} children, {r.adults} staff
                    </span>
                  </p>
                </li>
              ))}
            </ul>
            <p className={s.small}>
              These are our own numbers and we keep to them all day, naps and lunch breaks included.
              Solveig, who runs the house, and Baraka, who cooks, are not counted in them.
            </p>
          </section>

          <Fees />

          <section className={s.settling} id="settling" aria-labelledby="nd-settling">
            <div className={s.intro}>
              <h2 id="nd-settling">Two weeks to get used to us</h2>
              <p>
                You stay first, then you leave for a little, then for longer. If it needs a third
                week it gets one, at no extra charge.
              </p>
            </div>
            <p className={s.key}>
              <span data-kind="with">With you in the room</span>
              <span data-kind="alone">With us</span>
            </p>
            {[0, 5].map((start) => (
              <div className={s.fortnight} key={start}>
                <h3>{start ? "Second week" : "First week"}</h3>
                <ol>
                  {SETTLING.slice(start, start + 5).map((d) => (
                    <li
                      key={d.day}
                      style={
                        {
                          "--from": d.from - 7.5,
                          "--long": d.to - d.from,
                          "--stay": d.stay,
                        } as CSSProperties
                      }
                    >
                      <h4>{d.day}</h4>
                      <p>
                        {clock(d.from)} to {clock(d.to)}
                      </p>
                      <div className={s.track} aria-hidden="true">
                        <i>
                          <b />
                        </i>
                      </div>
                      <p className={s.note}>{d.note}</p>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </section>

          <section className={s.menu} id="menu" aria-labelledby="nd-menu">
            <h2 id="nd-menu">This week Baraka is cooking</h2>
            <dl>
              {MENU.map((m) => (
                <div key={m.day}>
                  <dt>{m.day}</dt>
                  <dd>{m.lunch}</dd>
                  <dd>{m.snack}</dd>
                </div>
              ))}
            </dl>
            <p className={s.small}>
              Lunch at 12:30, the smaller plate at 15:00, water all day. There are no nuts in our
              kitchen. Tell us about allergies before the first day and we go through every dish
              with you.
            </p>
          </section>

          <section className={s.ill} id="ill" aria-labelledby="nd-ill">
            <h2 id="nd-ill">Not well this morning?</h2>
            <Rules title="Stay at home" rules={HOME} />
            <Rules title="Come in" rules={COME} />
            <p className={s.small}>
              Ring us before 9:00 on <a href="tel:+441632960782">01632 960782</a>. These are house
              rules, not medical advice. If you are worried about your child, ask your GP or call
              111, and in an emergency 999.
            </p>
          </section>

          <Visit />
        </main>

        <footer className={s.footer}>
          <p>The Low Door</p>
          <address>14 Plover Street, Tarrowby</address>
          <p>
            <a href="tel:+441632960782">01632 960782</a>
            <a href="mailto:hello@lowdoor.example">hello@lowdoor.example</a>
          </p>
          <p>Closed on bank holidays, one week in August and one at Christmas.</p>
        </footer>
      </div>
    </Shell>
  );
}
