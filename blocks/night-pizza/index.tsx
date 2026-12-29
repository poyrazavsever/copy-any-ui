import { Rubik, Titan_One } from "next/font/google";
import type { CSSProperties } from "react";
import { ArtDefs } from "./art";
import { Counter } from "./counter";
import { Dough } from "./dough";
import { Hours } from "./hours";
import { CornerMap } from "./map";
import { ALLERGENS, PHONE, pounds, SLICE, TOPPINGS } from "./menu";
import s from "./night-pizza.module.css";
import { Trays } from "./trays";
import { Week } from "./week";

const display = Titan_One({ subsets: ["latin"], weight: "400" });
const body = Rubik({ subsets: ["latin"], weight: ["400", "500", "700"] });

const theme = {
  "--sec-bg": "#23115a",
  "--sec-fg": "#fffaf2",
  "--sec-muted": "#c9bdf0",
  "--sec-accent": "#d92f18",
  "--sec-accent-fg": "#fffaf2",
  "--sec-raised": "#392380",
  "--sec-line": "#5a43a8",
  "--sec-basil": "#0e6a3d",
  "--sec-basil-deep": "#0a5430",
  "--sec-paper": "#fffdfa",
  "--sec-lilac": "#e6defc",
  "--sec-ink": "#23115a",
  "--sec-ink-muted": "#5b4a8c",
  "--sec-dough": "#f6d08a",
  "--sec-box": "#d9a05e",
  "--sec-box-in": "#f0c78e",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function NightPizzaPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <ArtDefs />
      <header className={s.header}>
        <a className={s.brand} href="#top">
          Ottavo
        </a>
        <nav aria-label="Page">
          <a href="#week">Slice of the day</a>
          <a href="#trays">Office trays</a>
          <a href="#allergens">Allergens</a>
          <a href="#hours">Hours</a>
        </nav>
        <a className={s.headFind} href="#find">
          8 Fennel Street
        </a>
      </header>

      <main>
        <Counter />
        <Week />
        <Hours />

        <section className={s.find} id="find" aria-labelledby="find-title">
          <div className={s.findText}>
            <h2 id="find-title">On the corner</h2>
            <address>
              8 Fennel Street, Calderhythe
              <br />
              <a href={PHONE.href}>{PHONE.text}</a>
            </address>
            <p>
              Eleven stools, one long shelf and a hatch on Bobbin Lane if the queue is out of the
              door.
            </p>
          </div>
          <CornerMap />
        </section>

        <Dough />
        <Trays />

        <section className={s.allergens} id="allergens" aria-labelledby="allergens-title">
          <h2 id="allergens-title">What is in it</h2>
          {/* biome-ignore lint/a11y/noNoninteractiveTabindex: a table that scrolls needs keyboard focus */}
          <section className={s.tableWrap} aria-label="Allergens by slice" tabIndex={0}>
            <table>
              <thead>
                <tr>
                  <th scope="col">Slice</th>
                  {ALLERGENS.map((a) => (
                    <th scope="col" key={a}>
                      {a}
                    </th>
                  ))}
                  <th scope="col">Vegetarian</th>
                </tr>
              </thead>
              <tbody>
                {TOPPINGS.map((t) => (
                  <tr key={t.id}>
                    <th scope="row">{t.name}</th>
                    {ALLERGENS.map((a) => (
                      <td key={a} data-has={t.contains.includes(a) || undefined}>
                        {t.contains.includes(a) ? "Yes" : "No"}
                      </td>
                    ))}
                    <td>{t.veggie ? "Yes" : "No"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <div className={s.allergyNotes}>
            <p>
              <b>If you have an allergy, tell us before you order.</b> All slices share one oven,
              one counter and one kitchen, so any of them can carry traces of any allergen here, and
              we cannot promise otherwise.
            </p>
            <p>
              The nuts are almonds, in the pesto. Vegan slice: tomato, garlic and oregano, baked
              when you ask, {pounds(SLICE)}.
            </p>
          </div>
        </section>
      </main>

      <footer className={s.footer}>
        <p>Ottavo is Italian for an eighth.</p>
        <a href="mailto:hello@ottavo.example">hello@ottavo.example</a>
        <a href="#top">Back to the pie</a>
      </footer>
    </div>
  );
}
