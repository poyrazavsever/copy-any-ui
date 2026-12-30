import { Lexend, Lexend_Exa } from "next/font/google";
import type { CSSProperties } from "react";
import { Apply } from "./apply";
import s from "./job-ad-trade.module.css";
import { Pay } from "./pay";
import { Shift } from "./shift";
import { bakery, good, hard, perShift, pounds, team } from "./terms";

const lexend = Lexend({ subsets: ["latin"] });
const exa = Lexend_Exa({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#141b4d",
  "--sec-muted": "#555b80",
  "--sec-accent": "#ffd93d",
  "--sec-accent-fg": "#141b4d",
  "--sec-line": "#d5d8e8",
  "--sec-error": "#b3261e",
  "--font-display": lexend.style.fontFamily,
  "--font-body": lexend.style.fontFamily,
  "--font-small": exa.style.fontFamily,
} as CSSProperties;

export default function JobAdTradeSection() {
  return (
    <section aria-labelledby="job-ad-title" className={s.root} style={theme}>
      <Shift />
      <Pay />

      <div className={s.truth}>
        <div className={s.good}>
          <h3 className={s.title}>What is good</h3>
          <ul>
            {good.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
        <div className={s.hard}>
          <h3 className={s.title}>What is hard</h3>
          <ul>
            {hard.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className={s.people}>
        <h3 className={s.title}>Four of us, and a free apron</h3>
        <ul className={s.team}>
          {team.map((person) => (
            <li key={person.name}>
              <span aria-hidden="true" className={s.initials}>
                {person.initials}
              </span>
              <strong>{person.name}</strong>
              <span>{person.job}</span>
            </li>
          ))}
          <li className={s.you}>
            <span aria-hidden="true" className={s.initials}>
              ?
            </span>
            <strong>You</strong>
            <span>Second baker</span>
          </li>
        </ul>
        <p className={s.trial}>
          <strong>First, one trial shift.</strong> You bake with Bronagh from 3:00 to 11:00 and we
          pay you {pounds(perShift)} for it, whatever happens next. You hear yes or no within two
          days.
        </p>
      </div>

      <Apply />

      <p className={s.foot}>
        <strong>{bakery.name}</strong>
        <span>{bakery.address}</span>
        <a href={`tel:${bakery.phone.replaceAll(" ", "")}`}>{bakery.phone}</a>
      </p>
    </section>
  );
}
