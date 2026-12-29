import { Hind_Madurai, Red_Rose } from "next/font/google";
import type { CSSProperties } from "react";
import { Blinds } from "./blinds";
import s from "./curtain-maker.module.css";
import { Hero } from "./hero";
import { Measure } from "./measure";
import { OrderProvider } from "./order";
import { Samples } from "./samples";
import { CLOTHS, PHONE, pounds } from "./shop";
import { Visit } from "./visit";

const display = Red_Rose({ subsets: ["latin"], weight: ["500", "600"] });
const body = Hind_Madurai({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });

const theme = {
  "--page-bg": "#ffffff",
  "--page-fg": "#34152f",
  "--page-muted": "#6a5265",
  "--page-accent": "#f0a71e",
  "--page-accent-fg": "#34152f",
  "--page-wall": "#d5cec6",
  "--page-pale": "#efebe7",
  "--page-line": "#cdc4c4",
  "--page-field": "#8b7787",
  "--page-glass": "#dcebf4",
  "--page-on-dark": "#d9c9d5",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const DAYS = [
  { from: 1, to: 2, what: "Cloth arrives, rests flat and is checked" },
  { from: 3, to: 3, what: "Cut, both curtains from one roll" },
  { from: 4, to: 7, what: "Seams, lining, and hems sewn by hand" },
  { from: 8, to: 8, what: "Pleats set to your pole" },
  { from: 9, to: 9, what: "Hung for a night and steamed" },
  { from: 10, to: 10, what: "Folded, packed, and we ring you" },
];

const FITTING = [
  ["Measuring visit, taken off your order", "£25"],
  ["Pole up and curtains hung, first window", "£65"],
  ["Each further window, same day", "£35"],
  ["Old curtains and rails taken down", "Free"],
];

const WASH = [
  {
    kind: "linen",
    title: "Linen",
    rule: "Wash at 30°, half a drum, no tumble dryer. Hang it back damp and the creases fall out.",
  },
  {
    kind: "cotton",
    title: "Cotton",
    rule: "Wash at 30°, iron on the back while damp. It can shrink a little, so we leave a deep hem.",
  },
  {
    kind: "wool",
    title: "Wool",
    rule: "Do not wash. Air it by an open window, brush it downwards, dry clean when it needs it.",
  },
  {
    kind: "velvet",
    title: "Velvet",
    rule: "Dry clean only. Soft vacuum brush, always with the pile. Steam it, never iron it.",
  },
];

const HOURS = [
  ["Tuesday to Friday", "9:30 to 17:30"],
  ["Thursday", "until 20:00"],
  ["Saturday", "9:30 to 16:00"],
  ["Sunday and Monday", "Closed"],
];

export default function CurtainMakerPage() {
  return (
    <OrderProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Half Drawn
          </a>
          <nav aria-label="Main">
            <a href="#measure">Measuring</a>
            <a href="#blinds">Blinds</a>
            <a href="#visit">Fitting</a>
            <a href="#samples">Samples</a>
            <a href="#showroom">Showroom</a>
          </nav>
          <a className={s.call} href="tel:+441632960294">
            {PHONE}
          </a>
        </header>

        <main>
          <Hero />
          <Measure />
          <Blinds />

          <section className={s.making} aria-labelledby="cm-making">
            <h2 id="cm-making">Ten working days on our table</h2>
            <ol>
              {DAYS.map((d) => (
                <li key={d.what} style={{ "--from": d.from, "--to": d.to + 1 } as CSSProperties}>
                  <span className={s.what}>{d.what}</span>
                  <span className={s.bar}>
                    <b>
                      <span className={s.hidden}>Day </span>
                      {d.from === d.to ? d.from : `${d.from} to ${d.to}`}
                    </b>
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <section className={s.fitting} id="visit" aria-labelledby="cm-visit">
            <div>
              <h2 id="cm-visit">Anselm measures, Anselm hangs</h2>
              <p>
                The same person comes twice. If the tape was wrong, that is our problem and not
                yours. We drive up to 25 miles from Osmerley.
              </p>
              <dl>
                {FITTING.map(([what, price]) => (
                  <div key={what}>
                    <dt>{what}</dt>
                    <dd>{price}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <Visit />
          </section>

          <Samples />

          <section className={s.wash} aria-labelledby="cm-wash">
            <h2 id="cm-wash">Washing, or better not</h2>
            <dl>
              {WASH.map((w) => (
                <div key={w.kind}>
                  <dt>
                    {w.title}
                    <span aria-hidden="true">
                      {CLOTHS.filter((c) => c.kind === w.kind).map((c) => (
                        <i key={c.id} style={{ background: c.colour }} />
                      ))}
                    </span>
                  </dt>
                  <dd>{w.rule}</dd>
                </div>
              ))}
            </dl>
            <p>With a blackout lining, whatever the cloth: wipe the back, do not machine wash.</p>
          </section>

          <section className={s.showroom} id="showroom" aria-labelledby="cm-showroom">
            <ul aria-label="The eight cloths and their prices a metre">
              {CLOTHS.map((c) => (
                <li key={c.id}>
                  <i style={{ "--cloth": c.colour } as CSSProperties} />
                  <span>{c.name}</span>
                  <b>{pounds(c.price)}</b>
                </li>
              ))}
            </ul>
            <div className={s.place}>
              <div>
                <h2 id="cm-showroom">See them hang</h2>
                <p>
                  Full lengths by a south window, so you can judge them in real light. Bring a photo
                  of the room and your measurements.
                </p>
              </div>
              <address>
                Half Drawn
                <br />
                14 Bellfounder Street
                <br />
                Osmerley
                <br />
                <a href="tel:+441632960294">{PHONE}</a>
                <br />
                <a href="mailto:hello@halfdrawn.example">hello@halfdrawn.example</a>
              </address>
              <dl>
                {HOURS.map(([day, time]) => (
                  <div key={day}>
                    <dt>{day}</dt>
                    <dd>{time}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        </main>
      </div>
    </OrderProvider>
  );
}
