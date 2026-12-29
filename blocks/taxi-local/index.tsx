import { Phone } from "lucide-react";
import { Sofia_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { Chair } from "./chair";
import { CARS, money, PHONE, PHONE_HREF, placeName, quote, SHIFTS } from "./fleet";
import { Hero } from "./hero";
import { Lost } from "./lost";
import { RideProvider } from "./ride-context";
import { Runs } from "./runs";
import { School } from "./school";
import { Tariff } from "./tariff";
import s from "./taxi-local.module.css";
import type { PlaceId } from "./town";

const sofia = Sofia_Sans({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#35102f",
  "--sec-muted": "#6b4a66",
  "--sec-accent": "#47123f",
  "--sec-accent-fg": "#ffffff",
  "--sec-accent-soft": "#d9c3d5",
  "--sec-accent-line": "#7d4a75",
  "--sec-mint": "#9cecca",
  "--sec-mint-deep": "#5fcfa6",
  "--sec-mint-pale": "#dff8ee",
  "--sec-sign": "#ffb21a",
  "--sec-line": "#dccfda",
  "--font-display": sofia.style.fontFamily,
  "--font-body": sofia.style.fontFamily,
} as CSSProperties;

const BILL: { day: string; who: string; from: PlaceId; to: PlaceId; night?: boolean }[] = [
  { day: "3 Nov", who: "J. Falk", from: "station", to: "retail" },
  { day: "6 Nov", who: "Visitor", from: "station", to: "hotel" },
  { day: "6 Nov", who: "Visitor", from: "hotel", to: "retail", night: true },
  { day: "18 Nov", who: "A. Mbeki", from: "retail", to: "hospital" },
  { day: "27 Nov", who: "J. Falk", from: "retail", to: "netherfold" },
];

const lines = BILL.map((b) => ({
  ...b,
  sum: quote({ night: false, people: 1, cases: 0, chair: false, ...b }).sum,
}));

export default function TaxiLocalPage() {
  return (
    <RideProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top">
            <span aria-hidden="true">9</span>
            Nine Cars
          </a>
          <nav aria-label="Main">
            <a href="#runs">Airport and hospital</a>
            <a href="#school">School run</a>
            <a href="#wheelchair">Wheelchair car</a>
            <a href="#firms">Firms</a>
            <a href="#drivers">Drivers</a>
            <a href="#lost">Lost</a>
            <a href="#tariff">Tariff</a>
          </nav>
          <a className={s.ring} href={PHONE_HREF}>
            <Phone size={18} aria-hidden="true" />
            {PHONE}
          </a>
        </header>

        <main>
          <Hero />
          <Runs />
          <School />
          <Chair />

          <section className={s.firms} id="firms" aria-labelledby="firms-title">
            <div>
              <h2 id="firms-title">Firms pay once a month</h2>
              <p>
                Your people order with their name, nobody collects receipts. On the first of the
                month you get one bill with every ride on it, at the same tariff everyone pays.
                Fourteen days to settle, no fee, no minimum.
              </p>
              <a
                className={s.dark}
                href="mailto:firms@ninecars.example?subject=An%20account%20for%20our%20firm"
              >
                Open an account
              </a>
            </div>
            <table>
              <caption>A bill for November</caption>
              <tbody>
                {lines.map((l) => (
                  <tr key={`${l.day}-${l.from}-${l.to}`}>
                    <td>{l.day}</td>
                    <td>
                      {placeName(l.from)} to {placeName(l.to)}
                      <span>{l.night ? `${l.who}, night` : l.who}</span>
                    </td>
                    <td>{money(l.sum)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row" colSpan={2}>
                    Five rides
                  </th>
                  <td>{money(lines.reduce((a, l) => a + l.sum, 0))}</td>
                </tr>
              </tfoot>
            </table>
          </section>

          <section className={s.drivers} id="drivers" aria-labelledby="drivers-title">
            <h2 id="drivers-title">Fifteen drivers, nine cars, no strangers</h2>
            <div className={s.shifts}>
              {SHIFTS.map((shift) => (
                <section key={shift.id} aria-labelledby={`shift-${shift.id}`}>
                  <h3 id={`shift-${shift.id}`}>
                    {shift.name}
                    <span>{shift.hours}</span>
                  </h3>
                  <ul>
                    {shift.drivers.map((d) => (
                      <li key={d.name}>
                        <b>{d.name}</b>
                        <span>
                          Car {d.car}, {CARS[d.kind].name.toLowerCase()}
                        </span>
                        <span>{d.note}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </section>

          <Lost />
          <Tariff />
        </main>

        <footer className={s.footer}>
          <a href={PHONE_HREF}>{PHONE}</a>
          <div>
            <p>Somebody answers day and night, every day of the year.</p>
            <address>
              Nine Cars, Weighbridge Yard, Dunmorrow
              <br />
              <a href="mailto:hello@ninecars.example">hello@ninecars.example</a>
            </address>
          </div>
        </footer>
      </div>
    </RideProvider>
  );
}
