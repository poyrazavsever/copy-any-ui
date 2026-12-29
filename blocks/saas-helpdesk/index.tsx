import { Schibsted_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import { Hero } from "./hero";
import { Move } from "./move";
import { Price } from "./price";
import { Report } from "./report";
import s from "./saas-helpdesk.module.css";
import { Saved } from "./saved";
import { Start } from "./start";

const sans = Schibsted_Grotesk({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#fbf6bd",
  "--sec-fg": "#211a45",
  "--sec-muted": "#585073",
  "--sec-accent": "#5b2ee5",
  "--sec-accent-fg": "#fffee9",
  "--sec-paper": "#fffef2",
  "--sec-fold": "#e9e2f7",
  "--sec-tint": "#dacdfb",
  "--sec-line": "#d8d093",
  "--sec-edge": "#857da3",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

const LINKS = [
  ["#day", "One day"],
  ["#saved", "Saved replies"],
  ["#report", "Report"],
  ["#price", "Price"],
];

const DAY = [
  {
    time: "8:52",
    who: "Hyun-woo Bae writes",
    kind: "customer",
    text: "The arm of my reading lamp dropped this morning and will not stay up. Is that something you repair?",
  },
  {
    time: "8:55",
    who: "Yusra takes it",
    kind: "event",
    text: "From now on, everybody else sees a name on it.",
  },
  {
    time: "9:03",
    who: "Yusra answers",
    kind: "team",
    text: "Hello Hyun-woo, yes, we do. It is nearly always the spring. Could you send me a picture of the joint?",
  },
  {
    time: "11:20",
    who: "A note between colleagues",
    kind: "private",
    text: "Yusra: Is this the old spring? Anselm: It is. Two left in the drawer, I have put one aside.",
    aside: "Hyun-woo never sees this part.",
  },
  {
    time: "11:26",
    who: "Asleep until 15:00",
    kind: "event",
    text: "Hyun-woo will bring the lamp at three. Until then it is out of everybody’s way.",
  },
  {
    time: "15:40",
    who: "Hyun-woo writes again",
    kind: "customer",
    text: "Home, plugged in, and the arm stays where I put it. Thank you both.",
    solved: true,
  },
];

const SAFETY = [
  [
    "Where is our mail kept?",
    "On servers in Ireland, with a second copy in Finland. Both copies are encrypted.",
  ],
  [
    "Can your staff read it?",
    "Only if you ask for help and press Allow. It ends after one hour, and you see a list of what was opened.",
  ],
  [
    "What if somebody leaves?",
    "You remove them and they are signed out on every device. Their conversations stay with the team.",
  ],
  [
    "Can we take everything with us?",
    "Yes. One button gives you every conversation as a file. We delete our copies 30 days after you close the account.",
  ],
  [
    "What do you not have?",
    "A security certificate. If your company needs one from every supplier, we are not the right choice yet.",
  ],
];

export default function SaasHelpdeskPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <header className={s.header}>
        <a className={s.brand} href="#top">
          <svg viewBox="0 0 32 26" width="32" height="26" aria-hidden="true">
            <path d="M1 1h30L16 13z" />
            <path d="M1 6.2V25h30V6.2L16 18z" />
          </svg>
          Lettertray
        </a>
        <nav aria-label="Page">
          {LINKS.map(([href, label]) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </nav>
        <a className={s.headerCta} href="#start">
          Start free
        </a>
      </header>

      <main>
        <Hero />

        <section className={s.day} id="day" aria-labelledby="day-title">
          <h2 id="day-title">One broken lamp, from morning to solved</h2>
          <ol>
            {DAY.map((d) => (
              <li key={d.time} data-kind={d.kind}>
                <time>{d.time}</time>
                <div>
                  <h3>{d.who}</h3>
                  <p>{d.text}</p>
                  {d.aside && <p className={s.aside}>{d.aside}</p>}
                  {d.solved && (
                    <span className={s.stamp} data-tall="" data-still="">
                      Solved
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ol>
          <p className={s.tally}>
            First answer after <b>11 minutes</b>. Solved after <b>6 hours 48</b>. Two colleagues
            helped, and Hyun-woo told the story once.
          </p>
        </section>

        <Saved />
        <Report />
        <Move />
        <Price />

        <section className={s.safety} id="safety" aria-labelledby="safety-title">
          <h2 id="safety-title">Other people’s letters, kept properly</h2>
          <dl>
            {SAFETY.map(([q, a]) => (
              <div key={q}>
                <dt>{q}</dt>
                <dd>{a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <Start />
      </main>

      <footer className={s.footer}>
        <p>Lettertray, 4 Sluice Lane, Ardenmouth</p>
        <p>
          <a href="mailto:hello@lettertray.example">hello@lettertray.example</a>
          <a href="tel:+441632960581">01632 960581</a>
        </p>
        <p>A person answers, Monday to Friday, 9:00 to 17:00.</p>
      </footer>
    </div>
  );
}
