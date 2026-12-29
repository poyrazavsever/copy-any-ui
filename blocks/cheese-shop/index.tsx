import { Caprasimo, Hanken_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./cheese-shop.module.css";
import { BoardLink, Collect } from "./collect";
import { Counter } from "./counter";
import { Evenings } from "./evenings";
import { Guests } from "./guests";
import { Hero } from "./hero";
import { ShopProvider } from "./shop";

const display = Caprasimo({ subsets: ["latin"], weight: "400" });
const body = Hanken_Grotesk({ subsets: ["latin"], weight: ["400", "600"] });

const theme = {
  "--sec-bg": "#ffeea6",
  "--sec-fg": "#14204a",
  "--sec-muted": "#454d70",
  "--sec-accent": "#f47a20",
  "--sec-accent-fg": "#14204a",
  "--sec-sheet": "#fffbe9",
  "--sec-navy": "#14204a",
  "--sec-navy-fg": "#ffeea6",
  "--sec-navy-muted": "#c5cbe2",
  "--sec-navy-line": "rgba(255, 238, 166, 0.24)",
  "--sec-line": "rgba(20, 32, 74, 0.24)",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const pours = [
  {
    cheese: "Fresh and young",
    like: "Pale Kid",
    glass: "Sauvignon Blanc",
    none: "Elderflower and soda",
    why: "Sharp meets sharp, and both taste sweeter.",
  },
  {
    cheese: "Soft, white rind",
    like: "Milkwell, Thistle End",
    glass: "Dry sparkling wine",
    none: "Cloudy apple juice",
    why: "Bubbles and acid cut through the cream.",
  },
  {
    cheese: "Hard",
    like: "Long Alder, Old Drover",
    glass: "Dry cider",
    none: "Roasted oolong tea",
    why: "Toasted, nutty flavours find each other.",
  },
  {
    cheese: "Washed rind",
    like: "Saffron Ditch, Ember",
    glass: "Brown ale",
    none: "Ginger beer",
    why: "It takes malt or spice to answer back.",
  },
  {
    cheese: "Blue",
    like: "Nightjar, Low Tide",
    glass: "Port",
    none: "Dark grape juice",
    why: "Salt loves sugar. This is the whole trick.",
  },
];

const keeps = [
  { kind: "Fresh", days: 5, text: "5 days" },
  { kind: "Soft, white rind", days: 7, text: "1 week" },
  { kind: "Washed rind", days: 10, text: "10 days" },
  { kind: "Blue", days: 21, text: "3 weeks" },
  { kind: "Hard", days: 35, text: "5 weeks" },
];

export default function CheeseShopPage() {
  return (
    <ShopProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Rindle
          </a>
          <nav aria-label="Main">
            <a href="#counter">Cheeses</a>
            <a href="#guests">For guests</a>
            <a href="#evenings">Evenings</a>
          </nav>
          <BoardLink />
        </header>

        <main>
          <Hero />
          <Counter />
          <Guests />

          <section className={s.pour} aria-labelledby="cs-pour">
            <h2 id="cs-pour">What to pour</h2>
            <table>
              <thead>
                <tr>
                  <th scope="col">With</th>
                  <th scope="col">A glass of</th>
                  <th scope="col">Or, without alcohol</th>
                  <th scope="col">Because</th>
                </tr>
              </thead>
              <tbody>
                {pours.map((p) => (
                  <tr key={p.cheese}>
                    <th scope="row">
                      {p.cheese}
                      <span>{p.like}</span>
                    </th>
                    <td data-head="A glass of">{p.glass}</td>
                    <td data-head="Or, without alcohol">{p.none}</td>
                    <td>{p.why}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className={s.keep} aria-labelledby="cs-keep">
            <h2 id="cs-keep">Let it breathe, but not too much</h2>
            <div className={s.advice}>
              <p>
                Keep the paper we wrap it in. Cling film makes cheese sweat, and bare air makes it
                crack.
              </p>
              <p>
                The vegetable drawer is the best spot in the fridge: cold, but a little damp. Give
                blue its own box, because its mould travels.
              </p>
              <p>Take it out an hour before you eat. Cold cheese keeps its flavour to itself.</p>
            </div>
            <div className={s.days}>
              <h3>Best eaten within</h3>
              <dl>
                {keeps.map((k) => (
                  <div key={k.kind}>
                    <dt>{k.kind}</dt>
                    <dd style={{ "--days": k.days / 35 } as CSSProperties}>{k.text}</dd>
                  </div>
                ))}
              </dl>
              <p>
                Pregnant, or cooking for someone who is? Skip soft cheeses with a white or washed
                rind, soft blues, and any soft cheese made with raw milk, unless cooked until
                steaming hot. Ask us, we will find you a good hard one.
              </p>
            </div>
          </section>

          <Evenings />
          <Collect />
        </main>

        <footer className={s.footer}>
          <span className={s.brand}>Rindle</span>
          <address>
            8 Weighhouse Row, Orrinstead. <a href="tel:01632960617">01632 960617</a>{" "}
            <a href="mailto:counter@rindle.example">counter@rindle.example</a>
          </address>
          <p>Every cheese contains milk. Tell us about allergies before we cut.</p>
        </footer>
      </div>
    </ShopProvider>
  );
}
