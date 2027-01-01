import { Outfit } from "next/font/google";
import type { CSSProperties } from "react";
import { bottle, euro, SIZES, WEEKS } from "./harvest";
import s from "./olive-oil.module.css";
import { Shop } from "./shop";

const outfit = Outfit({ subsets: ["latin"], weight: ["300", "400", "500"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#2f1630",
  "--sec-muted": "#6a546b",
  "--sec-accent": "#2f1630",
  "--sec-accent-fg": "#ffffff",
  "--sec-mist": "#f1f4ec",
  "--sec-line": "#dcdcd6",
  "--sec-gold": "#e3c04a",
  "--font-display": outfit.style.fontFamily,
  "--font-body": outfit.style.fontFamily,
} as CSSProperties;

const NIGHT = [
  ["16:30", "The last crates come down from the trees. Nets, hand rakes, no ladders after dark."],
  ["18:00", "Leaves are blown off, the olives washed in cold water."],
  ["18:40", "The mill crushes them whole, stones and all."],
  ["19:00", "The paste is stirred slowly for thirty minutes, never warmer than 27 °C."],
  ["19:40", "A centrifuge parts oil from water and pulp. It comes out cloudy and very green."],
  ["21:00", "The tank is closed. Steel, dark, no air on top."],
];

const LABEL = [
  [
    "Extra virgin",
    "The top grade: pressed without chemicals, acidity of 0.8% or less, and no faults when a panel tastes it.",
  ],
  ["Harvest date", "Worth more than the best before date. Oil does not get better with age."],
  ["Where", "Grown and pressed in one place. A blend from several countries has to say so."],
  [
    "Best before",
    "Eighteen months after bottling for us. Once it is open, use it within two or three.",
  ],
];

const QUESTIONS = [
  [
    "Is greener oil better oil?",
    "No. The colour tells you how ripe the olives were, not how good the oil is. Professional tasters drink from tinted glasses so that they cannot see it.",
  ],
  [
    "Why does the first week cost more?",
    "Young olives hold less oil. In week one we need about 9 kg of olives for a litre, in week six about 5.5 kg.",
  ],
  [
    "How do I keep it?",
    "Dark, cool and closed. A cupboard is fine, the shelf over the stove is not.",
  ],
  [
    "It went cloudy in the cold. Is it spoiled?",
    "No. Olive oil starts to set in the fridge and clears again at room temperature.",
  ],
];

export default function OliveOilPage() {
  return (
    <div className={s.root} style={theme}>
      <header className={s.header}>
        <a className={s.brand} href="#top">
          Oltrefosso
        </a>
        <nav aria-label="Main">
          <a href="#night">One night</a>
          <a href="#prices">Prices</a>
          <a href="#questions">Questions</a>
          <a href="#box">Fill a box</a>
        </nav>
      </header>

      <main>
        <Shop />

        <section className={s.night} id="night" aria-labelledby="night-title">
          <h2 id="night-title">From tree to tank in four and a half hours</h2>
          <ol>
            {NIGHT.map(([time, text], i) => (
              <li key={time} style={{ "--step": i } as CSSProperties}>
                <time>{time}</time>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={s.read} aria-labelledby="read-title">
          <div className={s.paper} aria-hidden="true">
            <b>Oltrefosso</b>
            <p>
              <i>1</i> Extra virgin olive oil
            </p>
            <p>
              <i>2</i> Harvested 26 October 2026
            </p>
            <p>
              <i>3</i> Grown and pressed in Pietrafona, Italy
            </p>
            <p>
              <i>4</i> Best before May 2028
            </p>
            <strong>500 ml</strong>
          </div>
          <div>
            <h2 id="read-title">How to read a label, ours or any other</h2>
            <ol>
              {LABEL.map(([name, text]) => (
                <li key={name}>
                  <h3>{name}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className={s.prices} id="prices" aria-labelledby="prices-title">
          <h2 id="prices-title">Every week, every size</h2>
          <table>
            <thead>
              <tr>
                <th scope="col">Week</th>
                {SIZES.map((v) => (
                  <th scope="col" key={v.ml}>
                    {v.ml} ml
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {WEEKS.map((w, i) => (
                <tr key={w.date}>
                  <th scope="row">
                    <i style={{ background: w.oil }} />
                    {i + 1}
                    <span>{w.date}</span>
                  </th>
                  {SIZES.map((v, k) => (
                    <td key={v.ml}>{euro(bottle(i, k))}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className={s.questions} id="questions" aria-labelledby="questions-title">
          <h2 id="questions-title">People ask us</h2>
          <dl>
            {QUESTIONS.map(([q, a]) => (
              <div key={q}>
                <dt>{q}</dt>
                <dd>{a}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>

      <footer className={s.footer}>
        <p>
          Oltrefosso, family Baldeschini
          <br />
          Strada del Fosso 7, Pietrafona
        </p>
        <p>
          The mill is open for tasting on Saturdays from 10 to 13.
          <br />
          <a href="mailto:frantoio@oltrefosso.example">frantoio@oltrefosso.example</a>
        </p>
      </footer>
    </div>
  );
}
