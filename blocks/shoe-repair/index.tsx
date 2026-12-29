import { Alfa_Slab_One, Asap } from "next/font/google";
import type { CSSProperties } from "react";
import { BeforeAfter } from "./before-after";
import { Builder, Dock } from "./builder";
import { Belt, Key } from "./drawings";
import { DropBoxForm } from "./drop-box";
import { JOBS, type Part } from "./jobs";
import s from "./shoe-repair.module.css";
import { TicketProvider } from "./ticket-context";

const display = Alfa_Slab_One({ subsets: ["latin"], weight: "400" });
const body = Asap({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });

const theme = {
  "--sec-bg": "#43091a",
  "--sec-fg": "#ffffff",
  "--sec-muted": "#cfdfec",
  "--sec-accent": "#b9d4e8",
  "--sec-accent-fg": "#43091a",
  "--sec-line": "#7d3a4c",
  "--sec-sheet": "#ffffff",
  "--sec-ink": "#43091a",
  "--sec-ink-muted": "#6e3646",
  "--sec-rule": "#dcc9cf",
  "--sec-blue-deep": "#9dbfd9",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const WHEN = ["Same day", "Next day", "2 days", "3 days"];
const SOLES: Part[] = ["heel", "half", "full"];

const MORE = [
  ["Welt sewn again", "£15 to £18", "Next day"],
  ["New zips", "£26 to £32", "2 days"],
  ["New zip slider", "£6", "While you wait"],
  ["Heel lining patched", "£11", "Next day"],
  ["Stretched half a size", "£10", "2 days"],
  ["Cleaned, creamed, polished", "£12", "Next day"],
];

const BELT = [
  ["New buckle", "£14", "Yours or one of ours"],
  ["Shortened", "£12", "Cut at the buckle, so the tip stays"],
  ["Extra hole", "£3", "While you wait"],
];

const BAGS = [
  ["Handle sewn back on", "£16"],
  ["Bag zip replaced", "£28"],
  ["Strap shortened", "£12"],
  ["Ring or clasp changed", "£9"],
];

const KEYS = [
  {
    kind: "cylinder",
    name: "Front door key",
    note: "For most cylinder locks",
    wait: "4 minutes",
    price: "£6",
  },
  {
    kind: "mortice",
    name: "Mortice key",
    note: "The long one, for older doors and sheds",
    wait: "10 minutes",
    price: "£9",
  },
  {
    kind: "security",
    name: "Security key",
    note: "Bring the card that came with the lock",
    wait: "3 days",
    price: "£22",
  },
] as const;

const CARE = [
  {
    name: "Smooth leather",
    does: "Brush off the dirt, wipe with a damp cloth, let it dry. Then a thin layer of cream, and brush again.",
    wet: "Stuff with newspaper and leave at room temperature.",
    never: "Dry it on a radiator. Leather cracks.",
  },
  {
    name: "Suede",
    does: "Let mud dry completely, then brush it out with a suede brush. A rubber lifts small marks.",
    wet: "Dry slowly, then brush the nap back up.",
    never: "Put polish or cream on it. It mats the nap.",
  },
  {
    name: "Trainers",
    does: "Laces and insoles out. Lukewarm water, a little mild soap, a soft brush, by hand.",
    wet: "Fill with paper, change it once, dry in the air.",
    never: "Use the tumble dryer. Heat softens the glue.",
  },
];

/** Start and end in hours. The bars and the words come from the same numbers. */
const BOX = { from: 6, to: 23 };
const HOURS = [
  { day: "Monday to Friday", counter: { from: 8, to: 17.5 } },
  { day: "Saturday", counter: { from: 8, to: 14 } },
  { day: "Sunday", counter: null },
];

const clock = (hour: number) => `${Math.floor(hour)}:${hour % 1 ? "30" : "00"}`;
const share = (hours: number) => `${(hours / (BOX.to - BOX.from)) * 100}%`;

export default function ShoeRepairPage() {
  return (
    <TicketProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Sprig & Welt
          </a>
          <nav aria-label="Page">
            <a href="#prices">Prices</a>
            <a href="#keys">Keys</a>
            <a href="#care">Care</a>
            <a href="#dropbox">Drop box and hours</a>
          </nav>
          <a className={s.phone} href="tel:01632960227">
            01632 960227
          </a>
        </header>

        <main>
          <section aria-labelledby="hero-title">
            <div className={s.title}>
              <h1 id="hero-title">New heels by lunch</h1>
              <p>
                Shoe repairs and keys at 6 Pump Yard, Addlestock. Tap the part that is worn and see
                what it costs.
              </p>
            </div>
            <Builder />
          </section>

          <BeforeAfter />

          <section className={s.prices} id="prices" aria-labelledby="prices-title">
            <h2 id="prices-title">Prices for the pair</h2>
            <table>
              <thead>
                <tr>
                  <th scope="col">
                    <span className={s.hidden}>Repair</span>
                  </th>
                  <th scope="col">Rubber</th>
                  <th scope="col">Leather</th>
                  <th scope="col">Cleated</th>
                  <th scope="col">Ready</th>
                </tr>
              </thead>
              <tbody>
                {SOLES.map((part) => (
                  <tr key={part}>
                    <th scope="row">{JOBS[part].name}</th>
                    {JOBS[part].materials.map((m) => (
                      <td key={m.id}>£{m.price}</td>
                    ))}
                    <td>{WHEN[JOBS[part].days]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <ul>
              {MORE.map(([name, price, when]) => (
                <li key={name}>
                  <span>{name}</span>
                  <span>{when}</span>
                  <b>{price}</b>
                </li>
              ))}
            </ul>
            <p>
              If a repair would cost more than the shoes are worth to you, we say so before we
              start.
            </p>
          </section>

          <section className={s.belts} aria-labelledby="belts-title">
            <h2 id="belts-title">Belts and bags come here too</h2>
            <Belt />
            <ul className={s.beltPoints}>
              {BELT.map(([name, price, note]) => (
                <li key={name}>
                  <b>
                    {name} <span>{price}</span>
                  </b>
                  <span>{note}</span>
                </li>
              ))}
            </ul>
            <dl className={s.bags}>
              {BAGS.map(([name, price]) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{price}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className={s.keys} id="keys" aria-labelledby="keys-title">
            <div className={s.keysHead}>
              <h2 id="keys-title">Keys, cut in the corner</h2>
              <p>
                Zeynab Coyle cuts them and checks every copy against yours. If it does not turn at
                home, bring it back and we cut another. We do not cut car keys.
              </p>
            </div>
            <ul>
              {KEYS.map((key) => (
                <li key={key.kind}>
                  <Key kind={key.kind} />
                  <div>
                    <h3>{key.name}</h3>
                    <p>{key.note}</p>
                  </div>
                  <span>{key.wait}</span>
                  <b>{key.price}</b>
                </li>
              ))}
            </ul>
          </section>

          <section className={s.care} id="care" aria-labelledby="care-title">
            <h2 id="care-title">So we see you less often</h2>
            <div>
              {CARE.map((row) => (
                <article key={row.name}>
                  <h3>{row.name}</h3>
                  <p>{row.does}</p>
                  <dl>
                    <div>
                      <dt>Soaked?</dt>
                      <dd>{row.wet}</dd>
                    </div>
                    <div>
                      <dt>Never</dt>
                      <dd>{row.never}</dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>
          </section>

          <section className={s.dropbox} id="dropbox" aria-labelledby="dropbox-title">
            <div>
              <h2 id="dropbox-title">Shut? Use the box in the door</h2>
              <p className={s.lead}>
                The drop box takes boots up to the knee, from {clock(BOX.from)} to {clock(BOX.to)}{" "}
                every day. We empty it at 8:00, Monday to Saturday, so anything in overnight is on
                the bench first.
              </p>
              <div className={s.legend} aria-hidden="true">
                <span>Drop box</span>
                <span>Counter</span>
              </div>
              <ul>
                {HOURS.map(({ day, counter }) => (
                  <li key={day} className={s.hour}>
                    <p className={s.hourHead}>
                      <b>{day}</b>
                      <span>
                        {counter
                          ? `Counter ${clock(counter.from)} to ${clock(counter.to)}`
                          : "Drop box only"}
                      </span>
                    </p>
                    <div className={s.track} aria-hidden="true">
                      {counter && (
                        <i
                          className={s.open}
                          style={{
                            left: share(counter.from - BOX.from),
                            width: share(counter.to - counter.from),
                          }}
                        />
                      )}
                    </div>
                  </li>
                ))}
              </ul>
              <div className={s.scale} aria-hidden="true">
                <span>{clock(BOX.from)}</span>
                <span>{clock(BOX.to)}</span>
              </div>
            </div>
            <DropBoxForm />
          </section>
        </main>

        <footer className={s.footer}>
          <p>
            <b>Sprig & Welt</b>, 6 Pump Yard, Addlestock, behind the post office
          </p>
          <p>
            <a href="tel:01632960227">01632 960227</a>
            <a href="mailto:bench@sprigandwelt.example">bench@sprigandwelt.example</a>
          </p>
        </footer>
        <Dock />
      </div>
    </TicketProvider>
  );
}
