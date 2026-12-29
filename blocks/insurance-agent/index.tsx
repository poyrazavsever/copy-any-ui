import { Phone } from "lucide-react";
import { Wix_Madefor_Display } from "next/font/google";
import type { CSSProperties } from "react";
import { CallBack } from "./call-back";
import { Claims } from "./claims";
import { PAID } from "./data";
import { Hero } from "./hero";
import s from "./insurance-agent.module.css";
import { Moments } from "./moments";
import { TopicProvider } from "./topic";

const sans = Wix_Madefor_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#14254f",
  "--sec-muted": "#4b5a80",
  "--sec-accent": "#ff6f5b",
  "--sec-accent-fg": "#14254f",
  "--sec-mint": "#46e3ae",
  "--sec-pale": "#e3eafa",
  "--sec-line": "#c3cee8",
  "--sec-navy-soft": "#c2cff0",
  "--sec-error": "#b3261a",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

const pounds = (n: number) => `£${Number.isInteger(n) ? n : n.toFixed(2)}`;

export default function InsuranceAgentPage() {
  return (
    <TopicProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a href="#top" className={s.brand}>
            Quist & Amari
          </a>
          <nav aria-label="Page">
            <a href="#moments">Life changes</a>
            <a href="#claims">Make a claim</a>
            <a href="#paid">How we are paid</a>
          </nav>
          <a href="tel:+441632960743" className={s.tel} aria-label="Ring 01632 960743">
            <Phone size={20} aria-hidden="true" />
            <span>01632 960743</span>
          </a>
          <a href="#call" className={s.button}>
            Call me back
          </a>
        </header>

        <main>
          <Hero />
          <Moments />

          <section className={s.nobody} aria-labelledby="nobody-title">
            <h2 id="nobody-title">And some things nobody pays for.</h2>
            <ul>
              <li>A boiler that is simply old.</li>
              <li>The sofa leg your own dog chewed.</li>
              <li>A bike taken through a door left unlocked.</li>
              <li>A home left empty longer than the policy allows, often 30 or 60 days.</li>
            </ul>
            <p>Usually, that is. Policies differ, and we would rather look now than after.</p>
          </section>

          <Claims />

          <section className={s.paid} id="paid" aria-labelledby="paid-title">
            <h2 id="paid-title">The insurer pays us. Here is how much.</h2>
            <p className={s.paidText}>
              When you buy through us, a part of the price is our commission. You see the exact sum
              in writing before you sign. We compare fourteen insurers, not the whole market.
            </p>
            <table>
              <caption>Examples for one year, before Insurance Premium Tax</caption>
              <thead>
                <tr>
                  <th scope="col">Policy</th>
                  <th scope="col">You pay</th>
                  <th scope="col">Of that, we get</th>
                </tr>
              </thead>
              <tbody>
                {PAID.map((p) => (
                  <tr key={p.name}>
                    <th scope="row">{p.name}</th>
                    <td>{pounds(p.price)}</td>
                    <td>
                      <div className={s.cut}>
                        <span className={s.bar} aria-hidden="true">
                          <i style={{ width: `${p.share}%` }} />
                        </span>
                        <b>{pounds((p.price * p.share) / 100)}</b>
                        <span className={s.share}>{p.share}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <dl>
              <div>
                <dt>Help with a claim</dt>
                <dd>£0</dd>
              </div>
              <div>
                <dt>Changing your address or car</dt>
                <dd>£0</dd>
              </div>
              <div>
                <dt>Advice when there is no commission, agreed first</dt>
                <dd>£75</dd>
              </div>
            </dl>
          </section>

          <CallBack />
        </main>

        <footer className={s.footer}>
          <p className={s.brand}>Quist & Amari</p>
          <address>
            9 Ferrier Street, Dunmere
            <br />
            Next to the library, step-free door
          </address>
          <p>
            Monday to Friday 9:00 to 17:00
            <br />
            Thursday until 19:00, Saturday 10:00 to 13:00
          </p>
          <p>
            <a href="tel:+441632960743">01632 960743</a>
            <a href="mailto:hello@quistamari.example">hello@quistamari.example</a>
          </p>
          <p className={s.legal}>
            Firm reference 000000 (example). You can look up any broker on the Financial Services
            Register. This page is general information and not a personal recommendation.
          </p>
        </footer>
      </div>
    </TopicProvider>
  );
}
