import { Gabarito } from "next/font/google";
import type { CSSProperties } from "react";
import { Dock } from "./bag";
import s from "./bakery-preorder.module.css";
import { BREADS, DAYS, pounds, SHOPS } from "./bread";
import { Collect } from "./collect";
import { Drawings } from "./drawings";
import { OrderProvider } from "./order-context";
import { Oven } from "./oven";
import { Shelf } from "./shelf";

const gabarito = Gabarito({ subsets: ["latin"], weight: ["400", "500", "700", "900"] });

const theme = {
  "--sec-bg": "#ffe994",
  "--sec-fg": "#4a1409",
  "--sec-muted": "#74412f",
  "--sec-accent": "#c8270f",
  "--sec-accent-fg": "#ffffff",
  "--sec-accent-deep": "#a81e0a",
  "--sec-shelf": "#ffffff",
  "--sec-board": "#f4c63f",
  "--sec-board-low": "#d9a41f",
  "--sec-line": "#ecdcae",
  "--font-display": gabarito.style.fontFamily,
  "--font-body": gabarito.style.fontFamily,
} as CSSProperties;

const HOURS = [
  ["Monday to Friday", "7:00 to 16:00", "7:00 to 18:30"],
  ["Saturday", "7:00 to 14:00", "7:00 to 13:00"],
  ["Sunday", "Closed", "Closed"],
];

export default function BakeryPreorderPage() {
  return (
    <OrderProvider>
      <div className={s.root} style={theme} id="top" data-oddney>
        <Drawings />
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Oddney Bakery
          </a>
          <nav aria-label="Main">
            <a href="#oven">Today's oven</a>
            <a href="#week">The week</a>
            <a href="#shops">Shops</a>
          </nav>
        </header>

        <main>
          <Shelf />
          <Collect />
          <Oven />

          <section className={s.week} id="week" aria-labelledby="week-title">
            <h2 id="week-title">What we bake on which day</h2>
            {/* biome-ignore lint/a11y/noNoninteractiveTabindex: the table scrolls sideways on narrow phones */}
            <section className={s.tableWrap} tabIndex={0} aria-label="Breads by day">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Bread</th>
                    {DAYS.map((d) => (
                      <th scope="col" key={d.id}>
                        <abbr title={d.name}>{d.name.slice(0, 3)}</abbr>
                      </th>
                    ))}
                    <th scope="col">Contains</th>
                    <th scope="col">Price</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.values(BREADS).map((b) => (
                    <tr key={b.id}>
                      <th scope="row">{b.name}</th>
                      {DAYS.map((d) => (
                        <td key={d.id}>
                          {d.shelf.includes(b.id) ? (
                            <i role="img" aria-label="Yes" />
                          ) : (
                            <span className={s.hidden}>No</span>
                          )}
                        </td>
                      ))}
                      <td>{b.allergens.join(", ")}</td>
                      <td>{pounds(b.price)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
            <p className={s.care}>
              Everything is made in one room with wheat, rye, milk, egg, sesame and nuts, so traces
              are always possible. If you have an allergy, please talk to us before you order.
            </p>
          </section>

          <section className={s.visit} id="shops" aria-labelledby="shops-title">
            <h2 id="shops-title">Two shops, the same trays</h2>
            <table className={s.open}>
              <thead>
                <tr>
                  <td />
                  {SHOPS.map((x) => (
                    <th scope="col" key={x.id}>
                      <b>{x.name}</b>
                      {x.street}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {HOURS.map(([when, row, arcade]) => (
                  <tr key={when}>
                    <th scope="row">{when}</th>
                    <td data-shop={SHOPS[0].name}>{row}</td>
                    <td data-shop={SHOPS[1].name}>{arcade}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </main>

        <footer className={s.footer}>
          <p className={s.late}>Running late? We hold your bag until noon.</p>
          <div>
            <p>
              Ring us and we hold it until closing. Bags nobody collects go to the Quayside Kitchen,
              still fresh.
            </p>
            <p>
              <a href="tel:+441632960418">01632 960418</a>
              <a href="mailto:hello@oddney.example">hello@oddney.example</a>
            </p>
          </div>
        </footer>
        <Dock />
      </div>
    </OrderProvider>
  );
}
