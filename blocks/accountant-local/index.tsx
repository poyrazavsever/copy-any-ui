import { ArrowRight } from "lucide-react";
import { Libre_Franklin, Literata } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./accountant-local.module.css";
import { AnswersProvider, Header } from "./answers";
import { Hero } from "./hero";
import { Sorter } from "./sorter";
import { Talk } from "./talk";
import { Year } from "./year";

const display = Literata({ subsets: ["latin"], weight: ["500", "600"] });
const body = Libre_Franklin({ subsets: ["latin"], weight: ["400", "600"] });

const theme = {
  "--page-bg": "#fdfdff",
  "--page-fg": "#1e1648",
  "--page-muted": "#58527a",
  "--page-accent": "#4a2ae0",
  "--page-accent-fg": "#ffffff",
  "--page-accent-light": "#7258f2",
  "--page-accent-deep": "#3014ab",
  "--page-accent-dark": "#200c78",
  "--page-yellow": "#ffc730",
  "--page-tint": "#e6e2fd",
  "--page-line": "#cdc8e6",
  "--page-paper": "#ffffff",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const SWAP = [
  { give: "The shoebox, or photos of it", get: "Every receipt filed and easy to find" },
  { give: "Bank statements, once a month", get: "One page: money in, money out, what is left" },
  { give: "The hours your staff worked", get: "Payslips, two days before payday" },
  { give: "A yes to our draft", get: "The return sent, with a copy for you" },
];

const EXTRAS = [
  { price: 25, what: "Adding someone new to the payroll" },
  { price: 35, what: "A letter about your income, for a bank or landlord" },
  { price: 60, what: "An old shoebox from before you joined", per: "for each 100 receipts" },
  { price: 70, what: "One hour on one big question" },
  { price: 90, what: "Paperwork for registering a new business" },
  { price: 220, what: "Final accounts when you close or sell" },
];

function Partners() {
  return (
    <svg className={s.duo} viewBox="0 0 640 430" aria-hidden="true">
      {/* Birgit */}
      <path d="M112 196C104 96 268 96 262 196L268 268H106Z" fill="#ffffff" />
      <path d="M46 430C46 326 96 292 187 292S328 326 328 430Z" fill="var(--page-yellow)" />
      <path d="M160 226H214V292C214 322 160 322 160 292Z" fill="#d99c7c" />
      <path d="M134 178C134 140 240 140 240 178V196C240 276 134 276 134 196Z" fill="#efb796" />
      <path
        d="M130 200C126 128 180 116 206 126C240 130 250 160 245 200C236 178 220 164 196 158C172 172 148 176 130 200Z"
        fill="#ffffff"
      />
      {/* Rohan */}
      <path d="M312 430C312 322 364 284 455 284S598 322 598 430Z" fill="var(--page-accent)" />
      <path d="M428 210H482V284C482 314 428 314 428 284Z" fill="#7d4a31" />
      <path d="M402 150C402 108 508 108 508 150V178C508 262 402 262 402 178Z" fill="#9c6040" />
      <path
        d="M402 176C402 262 508 262 508 176C500 206 484 212 455 212S410 206 402 176Z"
        fill="#231a3d"
      />
      <path
        d="M400 180C386 96 424 74 456 74S524 96 510 180C508 152 500 138 486 132C458 138 428 136 414 132C404 140 402 154 400 180Z"
        fill="#231a3d"
      />
    </svg>
  );
}

export default function AccountantLocalPage() {
  return (
    <AnswersProvider>
      <div className={s.root} style={theme} id="top">
        <Header />
        <main>
          <Hero />
          <Sorter />
          <Year />

          <section className={s.swap} aria-labelledby="swap-title">
            <h2 id="swap-title">You hand over this. You get back that.</h2>
            <ul>
              {SWAP.map((row) => (
                <li key={row.give}>
                  <span>{row.give}</span>
                  <ArrowRight aria-label="becomes" />
                  <b>{row.get}</b>
                </li>
              ))}
            </ul>
          </section>

          <section className={s.extras} id="extras" aria-labelledby="extras-title">
            <h2 id="extras-title">What costs extra</h2>
            <p>
              We tell you the price before we start. Calls and emails are part of your monthly fee,
              however many you need.
            </p>
            <dl>
              {EXTRAS.map((e) => (
                <div key={e.what}>
                  <dt>
                    {e.what}
                    {e.per && <small>{e.per}</small>}
                  </dt>
                  <dd>£{e.price}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className={s.partners} id="partners" aria-labelledby="partners-title">
            <h2 id="partners-title">Two partners. One of them picks up.</h2>
            <div className={s.pair}>
              <div>
                <h3>Birgit Quist</h3>
                <p>
                  Looks after freelancers and trades. Grew up above a hardware shop and can read a
                  receipt that has been through the wash.
                </p>
              </div>
              <Partners />
              <div>
                <h3>Rohan Naidoo</h3>
                <p>
                  Looks after shops and cafés. Ran the till in a bakery for six years, so knows what
                  a Saturday does to paperwork.
                </p>
              </div>
            </div>
          </section>

          <Talk />
        </main>

        <footer className={s.footer}>
          <p className={s.brand}>Quist &amp; Naidoo</p>
          <address>
            6 Bellfounder Street
            <br />
            Osmerley
          </address>
          <p>
            Monday to Thursday, 9:00 to 17:00
            <br />
            Friday, 9:00 to 13:00
          </p>
          <p>
            <a href="tel:+441632960549">01632 960549</a>
            <br />
            <a href="mailto:hello@quistnaidoo.example">hello@quistnaidoo.example</a>
          </p>
          <small>
            This page shows what we do and what it costs. It is not tax advice. For your own case,
            talk to us or to your tax office.
          </small>
        </footer>
      </div>
    </AnswersProvider>
  );
}
