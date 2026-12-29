import { Plus } from "lucide-react";
import { Caveat, Onest } from "next/font/google";
import type { CSSProperties } from "react";
import { Board } from "./board";
import { Clock } from "./clock";
import { Price } from "./price";
import s from "./saas-shifts.module.css";
import { Start } from "./start";
import { Swap } from "./swap";

const sans = Onest({ subsets: ["latin"] });
const pen = Caveat({ subsets: ["latin"], weight: "600" });

const theme = {
  "--sec-bg": "#fffcf8",
  "--sec-fg": "#3b1238",
  "--sec-muted": "#73516f",
  "--sec-accent": "#4a1646",
  "--sec-accent-fg": "#fffcf8",
  "--sec-line": "#e9dfe4",
  "--sec-soft": "#f7f0f1",
  "--sec-alert": "#bd1539",
  "--sec-alert-soft": "#fde4e6",
  "--sec-bake": "#ff9a76",
  "--sec-open": "#ffd042",
  "--sec-lunch": "#6fd3a5",
  "--sec-close": "#a8b8ff",
  "--sec-paper": "#ffffff",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
  "--font-pen": pen.style.fontFamily,
} as CSSProperties;

const LINKS = [
  ["#swaps", "Swaps"],
  ["#clock", "Time clock"],
  ["#fridge", "Why not paper"],
  ["#price", "Price"],
];

const PAPER = [
  { day: "Thu", bake: "Ines", open: "Marta", close: "Dev?", was: "Wren" },
  { day: "Fri", bake: "Kofi", open: "Marta", close: "Wren", was: "" },
  { day: "Sat", bake: "Kofi", open: "Marta", close: "Dev", was: "" },
  { day: "Sun", bake: "Kofi", open: "???", close: "Wren", was: "Ines" },
];

const PRINT = [
  { day: "Thu", bake: "Ines", open: "Marta", close: "Dev" },
  { day: "Fri", bake: "Kofi", open: "Marta", close: "Wren" },
  { day: "Sat", bake: "Kofi", open: "Marta", close: "Dev" },
  { day: "Sun", bake: "Kofi", open: "Marta", close: "Wren" },
];

const QUESTIONS = [
  [
    "Does my team need to install something?",
    "No. They get a link by text message and their week opens in the browser. Those who want an icon on the phone can add one.",
  ],
  [
    "Where do the 11 hours of rest come from?",
    "It is the daily rest most adult workers in the UK are entitled to. There are exceptions, and under-18s need more, so you can set your own number for each person. Oddhour warns you. It does not replace advice about employment law.",
  ],
  [
    "Can I still put a shift where it says no?",
    "Yes. It is your shop. The shift stays marked, with the reason, until you change it.",
  ],
  [
    "Do you run the payroll?",
    "No. You get one file a month with the hours of each person, and your accountant or payroll program takes it from there.",
  ],
  [
    "What happens when I stop?",
    "You download every past week as a spreadsheet. We delete the rest 30 days later.",
  ],
];

function Sheet({ printed }: { printed?: boolean }) {
  return (
    <div className={s.sheet} data-printed={printed || undefined}>
      <table>
        <caption>{printed ? "Tilda’s, 15 to 18 April" : "ROTA!! pls check"}</caption>
        <thead>
          <tr>
            <th scope="col">
              <span className={s.hidden}>Day</span>
            </th>
            <th scope="col">Bake</th>
            <th scope="col">Open</th>
            <th scope="col">Close</th>
          </tr>
        </thead>
        <tbody>
          {printed
            ? PRINT.map((r) => (
                <tr key={r.day}>
                  <th scope="row">{r.day}</th>
                  <td data-kind="bake">{r.bake}</td>
                  <td data-kind="open">{r.open}</td>
                  <td data-kind="close">{r.close}</td>
                </tr>
              ))
            : PAPER.map((r) => (
                <tr key={r.day}>
                  <th scope="row">{r.day}</th>
                  <td>{r.bake}</td>
                  <td>
                    {r.day === "Sun" && <s>{r.was}</s>} {r.open}
                  </td>
                  <td>
                    {r.day === "Thu" && <s>{r.was}</s>} {r.close}
                  </td>
                </tr>
              ))}
        </tbody>
      </table>
      <p>{printed ? "Printed Wednesday 14 April, 17:40" : "Ines away fri!!"}</p>
    </div>
  );
}

export default function SaasShiftsPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <header className={s.header}>
        <a className={s.brand} href="#top">
          <svg viewBox="0 0 30 24" width="30" height="24" aria-hidden="true">
            <rect x="0" y="0" width="18" height="10" rx="3" fill="var(--sec-open)" />
            <rect x="12" y="14" width="18" height="10" rx="3" fill="var(--sec-close)" />
          </svg>
          Oddhour
        </a>
        <nav aria-label="Page">
          {LINKS.map(([href, text]) => (
            <a key={href} href={href}>
              {text}
            </a>
          ))}
        </nav>
        <a className={s.headStart} href="#start">
          Start free
        </a>
      </header>

      <main>
        <Board />
        <Swap />
        <Clock />

        <section className={s.fridge} id="fridge" aria-labelledby="fridge-title">
          <h2 id="fridge-title">
            It replaces the paper on the fridge. Then it prints a better one.
          </h2>
          <div className={s.doors}>
            <div className={s.door}>
              <Sheet />
            </div>
            <div className={s.door}>
              <Sheet printed />
            </div>
          </div>
          <div className={s.captions}>
            <p>
              <b>Before.</b> Free, and it never needs charging. But Dev agreed in a text message,
              the question mark is three days old, and Wren took a photo before both.
            </p>
            <p>
              <b>After.</b> The same four days. The paper says when it was printed, and the phones
              always have the newest one. If three of you have worked the same days for years, stay
              with the pen.
            </p>
          </div>
        </section>

        <Price />

        <section className={s.questions} id="questions" aria-labelledby="questions-title">
          <h2 id="questions-title">Asked before the first week</h2>
          <div>
            {QUESTIONS.map(([q, a], i) => (
              <details key={q} open={i === 0}>
                <summary>
                  {q}
                  <Plus size={22} aria-hidden="true" />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>

        <Start />
      </main>

      <footer className={s.footer}>
        <p>
          Oddhour, 3 Hobbin Wharf, Lindcastle
          <br />
          We answer from 8:00 to 18:00, Monday to Saturday.
        </p>
        <p>
          <a href="mailto:hello@oddhour.example">hello@oddhour.example</a>
          <a href="tel:+441632960739">01632 960739</a>
        </p>
      </footer>
    </div>
  );
}
