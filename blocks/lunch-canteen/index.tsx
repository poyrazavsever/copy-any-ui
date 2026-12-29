import { Kumbh_Sans, Shrikhand } from "next/font/google";
import type { CSSProperties } from "react";
import { Bike } from "./bike";
import { CanteenProvider } from "./canteen";
import s from "./lunch-canteen.module.css";
import { KINDS, NEXT_WEEK, PHONE, PHONE_HREF } from "./menu";
import { Office } from "./office";
import { Ten } from "./ten";
import { Week } from "./week";

const day = Shrikhand({ subsets: ["latin"], weight: "400" });
const body = Kumbh_Sans({ subsets: ["latin"], weight: ["400", "600", "800"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#27300f",
  "--sec-muted": "#55603a",
  "--sec-accent": "#d63a22",
  "--sec-accent-fg": "#ffffff",
  "--sec-olive": "#56651a",
  "--sec-sky": "#bfe1f3",
  "--sec-sky-pale": "#e6f3fa",
  "--sec-line": "#cfd8c0",
  "--sec-rim": "#1f4d7a",
  "--font-display": day.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

/** The day in the kitchen, in quarter hours from 7:00 to 16:00. */
const HOURS = [
  { what: "Cooking", when: "7:00", from: 1, to: 5, phone: false },
  { what: "Phone", when: "8:00 to 10:00", from: 5, to: 13, phone: true },
  { what: "Packing", when: "10:00", from: 13, to: 19, phone: false },
  { what: "Lunch", when: "11:30 to 14:00", from: 19, to: 29, phone: false },
  { what: "Phone", when: "14:00 to 15:30", from: 29, to: 35, phone: true },
];

export default function LunchCanteenPage() {
  return (
    <CanteenProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Big Ladle
          </a>
          <nav aria-label="Page">
            <a href="#bike">By bike</a>
            <a href="#ten">Ten lunches</a>
            <a href="#next">Next week</a>
            <a href="#phone">Find us</a>
          </nav>
          <a className={s.cta} href="#office">
            Office order
          </a>
        </header>

        <main>
          <div className={s.intro}>
            <h1>
              Monday is lentils. <span>Friday is fish.</span>
            </h1>
            <p>
              One menu a week, three plates a day, from £4.50. Eat at 14 Winch Street from 11:30, or
              at your desk by 12:15.
            </p>
          </div>

          <Week />
          <Office />
          <Bike />

          <section className={s.next} id="next" aria-labelledby="next-title">
            <h2 id="next-title">Next week</h2>
            <div className={s.nextHead} aria-hidden="true">
              {KINDS.map((k) => (
                <span key={k.id}>{k.label}</span>
              ))}
            </div>
            <ul>
              {NEXT_WEEK.map((d) => (
                <li key={d.name}>
                  <h3>
                    {d.name}
                    <span>{d.date}</span>
                  </h3>
                  {KINDS.map((k) => (
                    <p key={k.id}>
                      <span>{k.label}</span>
                      {d.dishes[k.id]}
                    </p>
                  ))}
                </li>
              ))}
            </ul>
          </section>

          <Ten />

          <section className={s.phone} id="phone" aria-labelledby="phone-title">
            <h2 id="phone-title">
              We pick up before ten and after two.
              <a href={PHONE_HREF}>{PHONE}</a>
            </h2>
            <ol className={s.hours} aria-label="Our day">
              {HOURS.map((h) => (
                <li
                  key={h.when}
                  data-phone={h.phone}
                  style={{ "--from": h.from, "--to": h.to } as CSSProperties}
                >
                  <b>{h.what}</b>
                  <span>{h.when}</span>
                </li>
              ))}
            </ol>
          </section>
        </main>

        <footer className={s.footer}>
          <address>Big Ladle, 14 Winch Street, Ottersby</address>
          <p>Monday to Friday, lunch from 11:30 to 14:00</p>
          <p>
            <a href="mailto:lunch@bigladle.example">lunch@bigladle.example</a>
          </p>
        </footer>
      </div>
    </CanteenProvider>
  );
}
