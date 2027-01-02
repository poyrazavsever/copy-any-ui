import { Lexend_Deca, Manrope } from "next/font/google";
import type { CSSProperties } from "react";
import { Evening } from "./evening";
import s from "./footer-evening.module.css";
import { Letter } from "./letter";

const display = Lexend_Deca({ subsets: ["latin"] });
const body = Manrope({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#ffe3c6",
  "--sec-fg": "#0e3a45",
  "--sec-muted": "#2c525d",
  "--sec-accent": "#ffb82e",
  "--sec-accent-fg": "#0e3a45",
  "--sec-field": "#fffaf3",
  "--sec-street": "#0e3a45",
  "--sec-street-fg": "#eef5f4",
  "--sec-street-muted": "#b3cdd0",
  "--sec-street-line": "#4b7680",
  // The sky at 16:00, 18:30 and 22:00, top, middle and foot.
  "--day-top": "#fff0df",
  "--day-mid": "#f6ece6",
  "--day-foot": "#c6e1f2",
  "--dusk-top": "#ffe3c6",
  "--dusk-mid": "#f3d3cc",
  "--dusk-foot": "#9dc4e3",
  "--night-top": "#dfe4ec",
  "--night-mid": "#b9c8de",
  "--night-foot": "#5c86aa",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const columns = [
  {
    title: "Join",
    links: ["Become a member", "What a share is", "Members’ meeting", "Vote on plans"],
  },
  { title: "Power", links: ["Tariffs", "Solar roofs", "Street batteries", "Live output"] },
  { title: "Help", links: ["Pay a bill", "Meter readings", "Moving home", "Power cuts"] },
  { title: "Co-op", links: ["About us", "Accounts", "Minutes", "Jobs"] },
];

const hours = [
  ["Mon to Fri", "9:00 to 17:30"],
  ["Saturday", "10:00 to 13:00"],
  ["Sunday", "Closed"],
];

const anchor = (text: string) => `#${text.toLowerCase().replaceAll("’", "").replaceAll(" ", "-")}`;

export default function FooterEveningSection() {
  return (
    <Evening
      className={s.root}
      style={theme}
      legal={
        <div className={s.legal}>
          <p>© 2027 Hobbin Green Electric, owned by its members</p>
          <ul>
            {["Privacy", "Terms", "Accessibility"].map((link) => (
              <li key={link}>
                <a href={anchor(link)}>{link}</a>
              </li>
            ))}
          </ul>
        </div>
      }
    >
      <div className={s.top}>
        <h2 className={s.sentence}>Power that belongs to the people who switch it on.</h2>
        <Letter />

        <div className={s.office}>
          <a href="#top" className={s.brand}>
            <svg viewBox="0 0 28 28" aria-hidden="true">
              <path d="M3 12.5 14 3l11 9.5V25H3Z" />
              <path className={s.spark} d="M15.6 9.5 9.5 17h3.7l-1 5.5 6.3-7.7h-3.9Z" />
            </svg>
            Hobbin Green Electric
          </a>
          <address>
            3 Garland Road
            <br />
            Hobbin Green HB4 7QD
            <a href="tel:+441632960689">01632 960 689</a>
            <a href="mailto:hello@hobbingreen.example">hello@hobbingreen.example</a>
          </address>
        </div>

        <div className={s.hours}>
          <h3>Office hours</h3>
          <dl>
            {hours.map(([day, time]) => (
              <div key={day}>
                <dt>{day}</dt>
                <dd>{time}</dd>
              </div>
            ))}
          </dl>
        </div>

        <nav className={s.links} aria-label="Footer">
          {columns.map(({ title, links }) => (
            <div key={title}>
              <h3>{title}</h3>
              <ul>
                {links.map((link) => (
                  <li key={link}>
                    <a href={anchor(link)}>{link}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
    </Evening>
  );
}
