import { Albert_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { Cupboard } from "./cupboard";
import { Hatch } from "./hatch";
import s from "./pharmacy-duty.module.css";
import { Prescription } from "./prescription";
import { Repeats } from "./repeats";
import { TimeRoot } from "./time";
import { Neighbours, Tonight } from "./tonight";

const albert = Albert_Sans({ subsets: ["latin"], weight: ["400", "600", "800"] });

/** Every colour has a day and a night value; the stylesheet mixes them by --night. */
const theme = {
  "--day-bg": "#ffffff",
  "--night-bg": "#05231a",
  "--day-fg": "#0a3d2a",
  "--night-fg": "#eaf7f0",
  "--day-muted": "#44695a",
  "--night-muted": "#a9cdbc",
  "--day-line": "#c4d9ce",
  "--night-line": "#28503f",
  "--day-green": "#00804a",
  "--night-green": "#006239",
  "--day-pale": "#e3f1e9",
  "--night-pale": "#0e3527",
  "--sec-accent-fg": "#ffffff",
  "--sec-amber": "#ffb52e",
  "--sec-amber-fg": "#0a3d2a",
  "--sec-paper": "#ffffff",
  "--sec-ink": "#0a3d2a",
  "--sec-lit": "#5dffab",
  "--font-display": albert.style.fontFamily,
  "--font-body": albert.style.fontFamily,
} as CSSProperties;

const SERVICES = [
  {
    name: "Blood pressure check",
    text: "Two readings, sitting down, written on a card you can show your GP.",
    time: "10 min",
    price: "£6",
  },
  {
    name: "Ear piercing",
    text: "Both lobes, studs included. Under 16 with a parent.",
    time: "20 min",
    price: "£28",
  },
  {
    name: "Travel advice",
    text: "Bring your route and dates. Vaccines, if you choose any, are priced apart.",
    time: "30 min",
    price: "£20",
  },
  {
    name: "Medicines talk",
    text: "Bring everything you take, and your questions.",
    time: "15 min",
    price: "Free",
  },
  {
    name: "Old medicines back",
    text: "Hand in what you no longer need. Please do not flush it.",
    time: "1 min",
    price: "Free",
  },
];

export default function PharmacyDutyPage() {
  return (
    <TimeRoot theme={theme}>
      <header className={s.header}>
        <a className={s.brand} href="#top">
          Vennor Pharmacy
        </a>
        <nav aria-label="Main">
          <a href="#services">Services</a>
          <a href="#cupboard">First aid</a>
          <a href="#repeats">Repeats</a>
        </nav>
        <a className={s.call} href="tel:01632960857">
          01632 960857
        </a>
      </header>

      <main>
        <Tonight />
        <Neighbours />
        <Prescription />
        <Hatch />

        <section className={s.services} id="services" aria-labelledby="services-title">
          <h2 id="services-title">At the counter, no booking</h2>
          <table>
            <thead className={s.srOnly}>
              <tr>
                <th scope="col">Service</th>
                <th scope="col">What happens</th>
                <th scope="col">Takes</th>
                <th scope="col">Price</th>
              </tr>
            </thead>
            <tbody>
              {SERVICES.map((x) => (
                <tr key={x.name}>
                  <th scope="row">{x.name}</th>
                  <td>{x.text}</td>
                  <td>{x.time}</td>
                  <td>{x.price}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            By day only, not at the night hatch. A reading is not a diagnosis: if a number worries
            you, we help you decide who to ask next.
          </p>
        </section>

        <Cupboard />
        <Repeats />
      </main>

      <footer className={s.footer}>
        <p className={s.footName}>
          14 Bellhouse Road,
          <br />
          Osmerby
        </p>
        <dl>
          <div>
            <dt>Monday to Saturday</dt>
            <dd>8:30 to 20:00</dd>
          </div>
          <div>
            <dt>Sunday</dt>
            <dd>10:00 to 16:00</dd>
          </div>
          <div>
            <dt>Our nights</dt>
            <dd>Thursday, Sunday</dd>
          </div>
        </dl>
        <p className={s.footContact}>
          <a href="tel:01632960857">01632 960857</a>
          <a href="mailto:counter@vennor.example">counter@vennor.example</a>
        </p>
        <p className={s.urgent}>
          If someone is in danger, call 999. For urgent advice when you cannot reach a pharmacist,
          call 111.
        </p>
      </footer>
    </TimeRoot>
  );
}
