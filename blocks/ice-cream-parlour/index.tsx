import { Modak, Sen } from "next/font/google";
import type { CSSProperties } from "react";
import { Defs } from "./art";
import { Boxes } from "./boxes";
import s from "./ice-cream-parlour.module.css";
import { Parlour } from "./parlour";
import { Party } from "./party";
import { Vote } from "./vote";

const display = Modak({ subsets: ["latin"], weight: "400" });
const body = Sen({ subsets: ["latin"], weight: ["400", "600", "700", "800"] });

const theme = {
  "--sec-bg": "#c3dc8c",
  "--sec-fg": "#3d1a12",
  "--sec-muted": "#64392d",
  "--sec-accent": "#ff8fa8",
  "--sec-accent-fg": "#3d1a12",
  "--sec-sheet": "#ffffff",
  "--sec-blush": "#ffe4e9",
  "--sec-line": "#e6dcd8",
  "--sec-steel": "#d5dcda",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

/** Degrees of the milk between five and noon. `x` and `y` are per cent of the drawing. */
const MORNING = [
  {
    time: "05:00",
    deg: "4°",
    x: 2,
    y: 77,
    title: "Milk arrives",
    text: "Whole milk from one farm, still cold from the night.",
  },
  {
    time: "05:40",
    deg: "85°",
    x: 12,
    y: 13,
    title: "Heated",
    text: "Milk, cream and sugar go up to 85 degrees and straight back down.",
  },
  {
    time: "06:20",
    deg: "4°",
    x: 22,
    y: 77,
    title: "Left alone",
    text: "Nearly four hours in the cold. It thickens, we have breakfast.",
  },
  {
    time: "10:00",
    deg: "4°",
    x: 73,
    y: 77,
    title: "Churned",
    text: "Sixteen batches, two machines, about ten minutes a batch.",
  },
  {
    time: "11:30",
    deg: "−13°",
    x: 95,
    y: 91,
    title: "Into the tubs",
    text: "Waves made with a spatula. Doors open at noon.",
  },
];

const YEAR = [
  ["January", 4],
  ["February", 4],
  ["March", 7],
  ["April", 7],
  ["May", 7],
  ["June", 10],
  ["July", 10],
  ["August", 10],
  ["September", 7],
  ["October", 7],
  ["November", 4],
  ["December", 4],
] as const;

export default function IceCreamParlourPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <Defs />
      <header className={s.header}>
        <a className={s.brand} href="#top">
          Pocolento
        </a>
        <nav aria-label="Main">
          <a href="#flavours">Flavours</a>
          <a href="#take-home">Take home</a>
          <a href="#parties">Parties</a>
          <a href="#hours">Hours</a>
        </nav>
      </header>

      <main>
        <Parlour />
        <Vote />

        <section className={s.making} aria-labelledby="icp-making">
          <div className={s.makingHead}>
            <h2 id="icp-making">Milk at five, gelato by noon</h2>
            <p>One line, the temperature of the milk. Most of the work is leaving it in peace.</p>
          </div>
          <div className={s.degrees} aria-hidden="true">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <path
                d="M0 77H2C8 77 8 13 12 13S16 77 22 77H73C82 77 86 91 95 91H100V100H0Z"
                fill="var(--sec-blush)"
              />
              <path
                d="M0 77H2C8 77 8 13 12 13S16 77 22 77H73C82 77 86 91 95 91H100"
                fill="none"
                stroke="var(--sec-accent)"
                strokeWidth="8"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            {MORNING.map((m) => (
              <span key={m.time} style={{ left: `${m.x}%`, top: `${m.y}%` }}>
                {m.deg}
              </span>
            ))}
          </div>
          <ol className={s.steps}>
            {MORNING.map((m) => (
              <li key={m.time}>
                <time>{m.time}</time>
                <h3>{m.title}</h3>
                <p>{m.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <Boxes />
        <Party />

        <section className={s.hours} id="hours" aria-labelledby="icp-hours">
          <div className={s.when}>
            <h2 id="icp-hours">Yes, we open in winter</h2>
            <table>
              <caption className={s.srOnly}>Opening hours through the year</caption>
              <tbody>
                <tr data-winter="">
                  <th scope="row">
                    November to February <span>Friday to Sunday</span>
                  </th>
                  <td>13:00 to 17:00</td>
                </tr>
                <tr>
                  <th scope="row">
                    March to May <span>Every day</span>
                  </th>
                  <td>12:00 to 19:00</td>
                </tr>
                <tr>
                  <th scope="row">
                    June to August <span>Every day</span>
                  </th>
                  <td>12:00 to 22:00</td>
                </tr>
                <tr>
                  <th scope="row">
                    September, October <span>Every day</span>
                  </th>
                  <td>12:00 to 19:00</td>
                </tr>
              </tbody>
            </table>
            <p>Winter only: hot chocolate with a scoop of fior di latte sinking in it, £4.50.</p>
          </div>
          <div className={s.year} aria-hidden="true">
            {YEAR.map(([month, open]) => (
              <div key={month} data-winter={open === 4 || undefined}>
                <span className={s.lolly} style={{ "--open": open } as CSSProperties}>
                  {open}
                  <i> h</i>
                </span>
                <span className={s.stick} />
                <span className={s.month}>
                  {month[0]}
                  <i>{month.slice(1, 3)}</i>
                </span>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className={s.footer}>
        <p>
          <b>Pocolento</b> is Italian for a bit slow. 9 Lido Steps, Thornsea Bay
        </p>
        <p>
          <a href="tel:+441632960382">01632 960382</a>
          <a href="mailto:ciao@pocolento.example">ciao@pocolento.example</a>
        </p>
      </footer>
    </div>
  );
}
