import { Catamaran, Yeseva_One } from "next/font/google";
import type { CSSProperties } from "react";
import { BoxProvider } from "./box-state";
import { Builder } from "./builder";
import { HOLIDAYS, HOURS, KINDS } from "./data";
import { Layers } from "./layers";
import { Piece, PieceDefs } from "./pieces";
import { Send } from "./send";
import s from "./sweet-shop-baklava.module.css";
import { TrayDrawing, Trays } from "./trays";

const display = Yeseva_One({ subsets: ["latin"], weight: "400" });
const body = Catamaran({ subsets: ["latin"], weight: ["500", "700"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#430a23",
  "--sec-muted": "#7a4459",
  "--sec-accent": "#b3114f",
  "--sec-accent-fg": "#ffffff",
  "--sec-accent-soft": "#ffdbe6",
  "--sec-accent-deep": "#8d0a3b",
  "--sec-green": "#c3d76a",
  "--sec-green-deep": "#9db440",
  "--sec-honey": "#f6b53a",
  "--sec-honey-deep": "#d98a1c",
  "--sec-line": "#ead5dd",
  "--sec-place": "#f6edf0",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const LONGEST = Math.max(...KINDS.map((k) => k.days));

function TeaGlass() {
  return (
    <svg
      className={s.glass}
      viewBox="0 0 420 520"
      role="img"
      aria-label="A tulip glass of red tea on a saucer, a pistachio square beside it"
    >
      <ellipse cx="210" cy="472" rx="206" ry="40" fill="#d98a1c" />
      <ellipse cx="210" cy="456" rx="204" ry="40" fill="#ffffff" />
      <ellipse cx="190" cy="450" rx="112" ry="18" fill="#ead5dd" />
      <path
        d="M88 60C92 150 138 176 138 246C138 310 96 330 100 396C102 436 136 450 190 450S278 436 280 396C284 330 242 310 242 246C242 176 288 150 292 60Z"
        fill="#ffffff"
        opacity="0.6"
      />
      <path
        d="M99 116C108 166 148 188 148 246C148 312 108 334 111 392C113 424 140 434 190 434S267 424 269 392C272 334 232 312 232 246C232 188 272 166 281 116Z"
        fill="#a3182b"
      />
      <ellipse cx="190" cy="116" rx="91" ry="15" fill="#cf3b37" />
      <path
        d="M118 150C128 180 164 200 163 246C162 312 124 336 127 388"
        fill="none"
        stroke="#ef8a78"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <ellipse cx="190" cy="60" rx="102" ry="17" fill="none" stroke="#ffffff" strokeWidth="6" />
      <g transform="translate(340 440) scale(0.8 0.5)">
        <Piece kind="square" />
      </g>
    </svg>
  );
}

export default function SweetShopBaklavaPage() {
  return (
    <BoxProvider>
      <div className={s.root} style={theme} id="top">
        <PieceDefs />

        <header className={s.header}>
          <a className={s.brand} href="#top">
            Varak
          </a>
          <nav aria-label="Main">
            <a href="#send">Posting</a>
            <a href="#holidays">Holidays</a>
            <a href="#weddings">Weddings</a>
          </nav>
          <a className={s.phone} href="#hours">
            Shop hours
          </a>
        </header>

        <main>
          <div className={s.hero}>
            <h1>
              By the tray, <span>by the piece</span>
            </h1>
            <Builder />
          </div>

          <section className={s.layers} aria-labelledby="layers-title">
            <h2 id="layers-title">Forty sheets, one bite</h2>
            <p>A pistachio square, cut through. This is all there is in it.</p>
            <Layers />
          </section>

          <section className={s.keeps} aria-labelledby="keeps-title">
            <div>
              <h2 id="keeps-title">How long it keeps</h2>
              <p>
                In its box, in a cool cupboard. Not in the fridge: the butter sets hard and the
                syrup turns grainy.
              </p>
              <p>
                Too much? Freeze it for up to three months, then let it thaw overnight with the lid
                on.
              </p>
            </div>
            <ul>
              {KINDS.map((k) => (
                <li key={k.id} style={{ "--part": k.days / LONGEST } as CSSProperties}>
                  <svg viewBox="-54 -58 112 124" aria-hidden="true">
                    <Piece kind={k.id} />
                  </svg>
                  <span>{k.name}</span>
                  <b>{k.days} days</b>
                </li>
              ))}
            </ul>
          </section>

          <section className={s.send} id="send" aria-labelledby="send-title">
            <h2 id="send-title">Send it almost anywhere</h2>
            <p>
              Parcels leave on Monday, Tuesday and Wednesday, so none of them spends a weekend in a
              depot.
            </p>
            <Send />
          </section>

          <section className={s.holidays} id="holidays" aria-labelledby="holidays-title">
            <h2 id="holidays-title">Order before the holidays</h2>
            <table>
              <caption className={s.srOnly}>Last days to order in 2027</caption>
              <thead>
                <tr>
                  <th scope="col">2027</th>
                  <th scope="col">Holiday</th>
                  <th scope="col">Last post, UK</th>
                  <th scope="col">Last day to collect</th>
                </tr>
              </thead>
              <tbody>
                {HOLIDAYS.map((h) => (
                  <tr key={h.name}>
                    <td>
                      <b>{h.day}</b> {h.month}
                    </td>
                    <th scope="row">
                      {h.name}
                      <span>{h.note}</span>
                    </th>
                    <td data-label="Last post, UK">{h.post}</td>
                    <td data-label="Last collection">{h.collect}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className={s.tea} id="hours" aria-labelledby="tea-title">
            <TeaGlass />
            <div>
              <h2 id="tea-title">Tea beside it</h2>
              <p>
                Black tea from Rize, no sugar. The syrup has that covered. Six stools at the window,
                no booking.
              </p>
              <dl className={s.lines}>
                <div>
                  <dt>Glass of tea</dt>
                  <dd>£1.80</dd>
                </div>
                <div>
                  <dt>Tea and two pistachio squares</dt>
                  <dd>£4.50</dd>
                </div>
                <div>
                  <dt>Loose tea to take home, 200 g</dt>
                  <dd>£6.50</dd>
                </div>
              </dl>
            </div>
            <div>
              <h2>Shop hours</h2>
              <address>
                8 Damson Street, Corvesham, two doors up from the post office.{" "}
                <a href="tel:+441632960593">01632 960593</a>
              </address>
              <dl className={s.lines}>
                {HOURS.map(([d, t]) => (
                  <div key={d}>
                    <dt>{d}</dt>
                    <dd>{t}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          <section className={s.weddings} id="weddings" aria-labelledby="weddings-title">
            <TrayDrawing />
            <div>
              <h2 id="weddings-title">Trays for weddings</h2>
              <p>
                Walnut inside, pistachio on top, £30 a kilo, baked that morning. Give us two weeks.
                We lend you the trays; bring them back within the week.
              </p>
              <Trays />
            </div>
          </section>
        </main>

        <footer className={s.footer}>
          <p>
            Everything we make contains nuts, wheat, milk and egg, and shares one kitchen. If you
            have an allergy, please ask before you buy.
          </p>
          <a href="mailto:post@varak.example">post@varak.example</a>
        </footer>
      </div>
    </BoxProvider>
  );
}
