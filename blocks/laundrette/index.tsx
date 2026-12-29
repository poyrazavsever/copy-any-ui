import { Figtree, Fredoka } from "next/font/google";
import type { CSSProperties } from "react";
import { Drum, DrumParts } from "./drum";
import { Fits } from "./fits";
import s from "./laundrette.module.css";
import { PROGRAMMES, pounds } from "./machines";
import { Quiet } from "./quiet";
import { Service } from "./service";
import { Socks } from "./socks";
import { Wall } from "./wall";

const display = Fredoka({ subsets: ["latin"], weight: ["500", "600"] });
const body = Figtree({ subsets: ["latin"], weight: ["400", "500", "600"] });

const theme = {
  "--sec-bg": "#bfe2f8",
  "--sec-fg": "#17365c",
  "--sec-muted": "#365678",
  "--sec-accent": "#e00b21",
  "--sec-accent-fg": "#ffffff",
  "--sec-accent-deep": "#b30618",
  "--sec-white": "#ffffff",
  "--sec-drum": "#86c1ec",
  "--sec-hole": "#5fa3d6",
  "--sec-navy": "#1c4d8c",
  "--sec-pink": "#ffb9c4",
  "--sec-line": "#cfe3f1",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const SIZES = [8, 12, 18] as const;

export default function LaundrettePage() {
  return (
    <div className={s.root} style={theme} id="top">
      <DrumParts />
      <header className={s.header}>
        <a className={s.brand} href="#top">
          Ten Doors
        </a>
        <nav aria-label="Page">
          <a href="#fits">What fits</a>
          <a href="#service">Service wash</a>
          <a href="#quiet">Quiet hours</a>
          <a href="#prices">Prices</a>
          <a href="#visit">Find us</a>
        </nav>
      </header>

      <main>
        <Wall />
        <Fits />
        <Service />
        <Quiet />

        <section className={s.prices} id="prices" aria-labelledby="prices-title">
          <h2 id="prices-title">Coins, card or phone</h2>
          <div className={s.pay}>
            <p>
              Every machine has a reader on its right side. Hold your card or phone there, or feed
              it £1 and £2 coins.
            </p>
            <p>
              The change machine by the door takes £5 and £10 notes. Holding a machine costs
              nothing, you pay when you start it.
            </p>
          </div>
          <table>
            <caption className={s.hidden}>Washer prices by programme and size</caption>
            <thead>
              <tr>
                <th scope="col">Washers</th>
                <th scope="col">Time</th>
                {SIZES.map((k) => (
                  <th scope="col" key={k}>
                    {k} kg
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PROGRAMMES.wash.map((p) => (
                <tr key={p.degrees}>
                  <th scope="row">
                    <b>{p.degrees}°</b> {p.name}
                  </th>
                  <td>{p.minutes} min</td>
                  {SIZES.map((k) => (
                    <td key={k}>{pounds(p.price[k] ?? 0)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <table>
            <caption className={s.hidden}>Dryer prices by programme</caption>
            <thead>
              <tr>
                <th scope="col">Dryers</th>
                <th scope="col">Time</th>
                <th scope="col">14 kg</th>
              </tr>
            </thead>
            <tbody>
              {PROGRAMMES.dry.map((p) => (
                <tr key={p.degrees}>
                  <th scope="row">
                    <b>{p.degrees}°</b> {p.name}
                  </th>
                  <td>{p.minutes} min</td>
                  <td>{pounds(p.price[14] ?? 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <Socks />

        <section className={s.visit} id="visit" aria-labelledby="visit-title">
          <div className={s.visitText}>
            <h2 id="visit-title">Open every day, even in the rain</h2>
            <dl>
              <div>
                <dt>Monday to Saturday</dt>
                <dd>7:00 to 22:00</dd>
                <dd className={s.lastWash}>last wash 21:00</dd>
              </div>
              <div>
                <dt>Sunday</dt>
                <dd>8:00 to 20:00</dd>
                <dd className={s.lastWash}>last wash 19:00</dd>
              </div>
              <div>
                <dt>Service wash desk</dt>
                <dd>8:00 to 18:00</dd>
                <dd className={s.lastWash}>not on Sunday</dd>
              </div>
            </dl>
            <address>
              41 Pinfold Street, Oxmere
              <br />
              Next to the chip shop, bench outside.
            </address>
            <p className={s.contact}>
              <a href="tel:+441632960572">01632 960572</a>
              <a href="mailto:hello@tendoors.example">hello@tendoors.example</a>
            </p>
          </div>
          <div className={s.lastDoor} aria-hidden="true">
            <Drum
              id={11}
              kind="dry"
              count={8}
              loaded
              running={false}
              live={false}
              tumbling={false}
            />
          </div>
        </section>
      </main>
    </div>
  );
}
