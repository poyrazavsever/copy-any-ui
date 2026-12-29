import { Be_Vietnam_Pro } from "next/font/google";
import type { CSSProperties } from "react";
import { add, pounds, SLIPS } from "./data";
import { Desk } from "./desk";
import { Ledger } from "./ledger";
import { Limits } from "./limits";
import { Matching } from "./matching";
import { Mileage } from "./mileage";
import { Price } from "./price";
import s from "./saas-expenses.module.css";

const sans = Be_Vietnam_Pro({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });

const theme = {
  "--sec-bg": "#ecfaf3",
  "--sec-fg": "#14224d",
  "--sec-muted": "#4a5877",
  "--sec-accent": "#ff5d47",
  "--sec-accent-fg": "#14224d",
  "--sec-line": "#bcd9cd",
  "--paper": "#ffffff",
  "--navy-line": "#3b4873",
  "--navy-muted": "#b4c0dc",
  "--shade": "rgba(96, 16, 20, 0.28)",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

const LINKS = [
  ["#month", "Month end"],
  ["#cards", "Cards"],
  ["#mileage", "Mileage"],
  ["#export", "Export"],
  ["#price", "Prices"],
] as const;

const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);
const TOTAL = pounds(add(SLIPS.map((x) => x.pence)));
/** The tallest day is £111.20; the picture leaves a little air above it. */
const CEILING = 11600;

function Brand() {
  return (
    <a className={s.brand} href="#top">
      <svg viewBox="0 0 24 28" aria-hidden="true">
        <path d="M2 0h20v28l-5-4-5 4-5-4-5 4z" fill="var(--sec-accent)" />
        <path d="M7 8h10M7 14h6" stroke="var(--sec-fg)" strokeWidth="2.5" />
      </svg>
      Crumple
    </a>
  );
}

export default function SaasExpensesPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <header className={s.header}>
        <Brand />
        <nav aria-label="Page">
          {LINKS.map(([href, text]) => (
            <a key={href} href={href}>
              {text}
            </a>
          ))}
        </nav>
        <a className={s.start} href="#start">
          Start free
        </a>
      </header>

      <main>
        <section className={s.hero}>
          <h1>
            Keep the receipt, <span>lose the paper.</span>
          </h1>
          <p className={s.lead}>
            Crumple reads your receipts, checks them against your limits and adds up the report.
          </p>
          <Desk />
        </section>

        <section className={s.month} id="month" aria-labelledby="month-title">
          <div className={s.monthText}>
            <h2 id="month-title">By the 31st, the month is already done</h2>
            <p className={s.monthSum}>
              <b>{TOTAL}</b>
              {SLIPS.length} receipts, one report
            </p>
          </div>
          <div
            className={s.days}
            role="img"
            aria-label={`October, day by day: ${SLIPS.length} receipts worth ${TOTAL}. The tallest day is Tuesday 13 October, with the train and the dinner that went over its limit.`}
          >
            {DAYS.map((day) => (
              <div key={day} className={s.day} data-key={[1, 13, 31].includes(day) || undefined}>
                {SLIPS.filter((x) => x.day === day).map((x) => (
                  <i
                    key={x.id}
                    style={{ height: `${(x.pence / CEILING) * 100}%` }}
                    data-over={x.id === "dinner" || undefined}
                  />
                ))}
                <span>{day}</span>
              </div>
            ))}
          </div>
          <p className={s.monthNote}>
            Each bar is one receipt on the day it was paid, as tall as its amount. The coral one is
            the dinner that went over its limit, noticed on the 13th and not at month end.
          </p>
        </section>

        <Matching />
        <Limits />
        <Mileage />
        <Ledger />
        <Price />

        <section className={s.data} id="data" aria-labelledby="data-title">
          <h2 id="data-title">Your data, and how it leaves</h2>
          <dl>
            <div>
              <dt>Receipt photos</dt>
              <dd>
                Encrypted, and kept until you delete them. Only you and your manager see them.
              </dd>
            </div>
            <div>
              <dt>Card lines</dt>
              <dd>Read only. We can see a payment, never make one.</dd>
            </div>
            <div>
              <dt>One receipt deleted</dt>
              <dd>Gone from the app at once, from the backups after 30 days.</dd>
            </div>
            <div>
              <dt>The account deleted</dt>
              <dd>
                The same 30 days, for everything. Save your export first: UK businesses usually have
                to keep VAT records for six years.
              </dd>
            </div>
          </dl>
        </section>
      </main>

      <footer className={s.footer}>
        <Brand />
        <nav aria-label="Footer">
          {LINKS.map(([href, text]) => (
            <a key={href} href={href}>
              {text}
            </a>
          ))}
          <a href="#data">Your data</a>
        </nav>
        <a href="mailto:hello@crumple.example">hello@crumple.example</a>
      </footer>
    </div>
  );
}
