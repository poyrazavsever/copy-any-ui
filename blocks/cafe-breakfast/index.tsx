import { Bagel_Fat_One, Figtree } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./cafe-breakfast.module.css";
import { Crockery, PlateArt } from "./crockery";
import { Groups } from "./groups";
import { Hero } from "./hero";
import { Request } from "./request";
import { Sets } from "./sets";
import { TableProvider } from "./table-context";
import { Waiting } from "./waiting";

const display = Bagel_Fat_One({ subsets: ["latin"], weight: "400" });
const body = Figtree({ subsets: ["latin"], weight: ["400", "500", "700"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#3b1d0f",
  "--sec-muted": "#6b5145",
  "--sec-accent": "#ffc21c",
  "--sec-accent-fg": "#3b1d0f",
  "--sec-sky": "#9bd7f7",
  "--sec-sky-deep": "#6fbce6",
  "--sec-sky-pale": "#e2f3fc",
  "--sec-yolk-deep": "#e79f00",
  "--sec-line": "#d9e4ea",
  "--sec-china": "#ffffff",
  "--sec-china-shade": "#c4d9e5",
  "--sec-on-dark": "#fff6e3",
  "--sec-on-dark-muted": "#d9c1b0",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const DRINKS = [
  {
    title: "Tea",
    rows: [
      ["Black tea, first pot", "On us"],
      ["Another pot", "£3.00"],
      ["Fresh mint", "£3.20"],
      ["Sage and lemon", "£3.20"],
    ],
  },
  {
    title: "Coffee",
    rows: [
      ["Filter, with one refill", "£3.40"],
      ["Espresso", "£2.60"],
      ["Flat white", "£3.80"],
      ["Coffee cooked in the pot", "£3.60"],
    ],
  },
];

export default function CafeBreakfastPage() {
  return (
    <TableProvider>
      <div className={s.root} style={theme} id="top">
        <Crockery />
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Common Spoon
          </a>
          <nav aria-label="Main">
            <a href="#sets">Sets</a>
            <a href="#waiting">Waiting times</a>
            <a href="#groups">Groups</a>
            <a href="#book">Book</a>
          </nav>
        </header>

        <main>
          <Hero />
          <Sets />
          <Waiting />

          <section className={s.drinks} aria-labelledby="drinks-title">
            <PlateArt dish="cup" className={s.bigCup} />
            <div className={s.drinksText}>
              <h2 id="drinks-title">The first pot of tea comes with the table</h2>
              <div className={s.drinkLists}>
                {DRINKS.map((group) => (
                  <table key={group.title}>
                    <caption>{group.title}</caption>
                    <tbody>
                      {group.rows.map(([name, price]) => (
                        <tr key={name}>
                          <th scope="row">{name}</th>
                          <td>{price}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ))}
              </div>
              <p>Oat milk costs nothing extra.</p>
            </div>
          </section>

          <Groups />

          <section className={s.dogs} id="dogs" aria-labelledby="dogs-title">
            <h2 id="dogs-title">Dogs sit by the window</h2>
            <div>
              <p>
                Six tables at the front are for people with dogs. There is a water bowl under each
                one, and we keep the back room free of dogs for guests who need that.
              </p>
              <ul>
                <li>On a short lead, on the floor</li>
                <li>Not on the chairs, not fed from our plates</li>
                <li>Two dogs a table at most</li>
                <li>Assistance dogs sit wherever you like</li>
              </ul>
            </div>
          </section>

          <section className={s.book} id="book" aria-label="Book a table and opening hours">
            <Request />
            <div className={s.visit}>
              <h2>Open six days</h2>
              <table>
                <tbody>
                  <tr>
                    <th scope="row">Monday</th>
                    <td>Closed</td>
                  </tr>
                  <tr>
                    <th scope="row">Tuesday to Sunday</th>
                    <td>8:00 to 15:00</td>
                  </tr>
                </tbody>
              </table>
              <p>The kitchen takes its last order at 14:30.</p>
              <address>
                22 Skillet Street, Averholm
                <br />
                <a href="tel:+441632960265">01632 960265</a>
              </address>
              <p className={s.allergy}>
                We cook with eggs, milk, wheat, nuts and sesame in one small kitchen. Tell us about
                an allergy before you order.
              </p>
            </div>
          </section>
        </main>

        <footer className={s.footer}>
          <p>Common Spoon, Averholm</p>
          <a href="mailto:hello@commonspoon.example">hello@commonspoon.example</a>
          <a href="#top">Back to the table</a>
        </footer>
      </div>
    </TableProvider>
  );
}
