import { Check } from "lucide-react";
import { Mulish, Rammetto_One } from "next/font/google";
import type { CSSProperties } from "react";
import { SlicedRing } from "./art";
import s from "./baker-simit.module.css";
import { BreakfastBox } from "./box";
import { Cafes } from "./cafes";
import { Carts } from "./carts";
import { ALLERGENS, CONTAINS, KINDS } from "./data";
import { Order } from "./order";
import { Trays } from "./trays";

const display = Rammetto_One({ subsets: ["latin"], weight: "400" });
const body = Mulish({ subsets: ["latin"], weight: ["500", "600", "800"] });

const theme = {
  "--sec-bg": "#ff4a22",
  "--sec-fg": "#470610",
  "--sec-muted": "#7b3434",
  "--sec-accent": "#470610",
  "--sec-accent-fg": "#ffffff",
  "--sec-sheet": "#ffffff",
  "--sec-gold": "#ffc24a",
  "--sec-line": "rgba(71, 6, 16, 0.32)",
  "--sec-tea": "#a80f12",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const STEPS = [
  {
    name: "Twist",
    text: "Two ropes of dough, twisted together and closed into a ring by hand.",
  },
  { name: "Dip", text: "Into grape molasses and water. It gives the colour and the shine." },
  { name: "Sesame", text: "Straight into a tray of sesame while the ring is still wet." },
  { name: "Oven", text: "A quarter of an hour in a very hot oven, then onto the pole." },
];

export default function BakerSimitPage() {
  return (
    <div className={s.root} style={theme}>
      <Order />

      <section className={s.made} aria-labelledby="made-title">
        <h2 id="made-title" className={s.hidden}>
          How a ring is made
        </h2>
        <SlicedRing className={s.sliced} />
        <ol>
          {STEPS.map((step) => (
            <li key={step.name}>
              <h3>{step.name}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <Trays />
      <BreakfastBox />
      <Carts />

      <section className={s.allergens} aria-labelledby="allergens-title">
        <div>
          <h2 id="allergens-title">What is in them</h2>
          <p>
            One small bakery, sesame everywhere. We cannot promise any ring is free of traces, so
            please ask before you order. Olives are stoned, but one can slip through.
          </p>
        </div>
        <table>
          <caption className={s.hidden}>Allergens in each kind of ring</caption>
          <thead>
            <tr>
              <td />
              {ALLERGENS.map((a) => (
                <th key={a} scope="col">
                  {a}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {KINDS.map((k) => (
              <tr key={k.id}>
                <th scope="row">{k.name}</th>
                {ALLERGENS.map((a) => (
                  <td key={a}>
                    {CONTAINS[k.id].includes(a) ? (
                      <>
                        <Check size={22} strokeWidth={3.2} aria-hidden="true" />
                        <span className={s.hidden}>Yes</span>
                      </>
                    ) : (
                      <span className={s.hidden}>No</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <Cafes />

      <footer className={s.footer}>
        <p>
          <b>Halka</b>, 14 Pinder Lane, Ostlebury
        </p>
        <p>
          <a href="tel:+441632960964">01632 960964</a>
          <a href="mailto:oven@halka.example">oven@halka.example</a>
        </p>
        <p>
          <a href="#top">Back to the pole</a>
        </p>
      </footer>
    </div>
  );
}
