import { Check, Minus } from "lucide-react";
import { Instrument_Sans } from "next/font/google";
import { Fragment } from "react";
import { Packages } from "./packages";
import { money, type Option, packs, weeksOf } from "./packs";
import s from "./pricing-ember.module.css";

const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-ember" });

const [spark, hearth] = packs;
const extra = (options: Option[], id: string) => {
  const o = options.find((option) => option.id === id);
  return o ? `+${money(o.price)}, ${weeksOf(o.weeks)}` : false;
};

type Cell = string | boolean;
const groups: { name: string; rows: [string, Cell, Cell][] }[] = [
  {
    name: "Design",
    rows: [
      ["Pages", "One", "Up to eight"],
      ["Rounds of changes", "Two", "Three"],
      ["Drawn for phones first", true, true],
      ["Your own set of icons", false, true],
    ],
  },
  {
    name: "Build",
    rows: [
      ["Contact form", true, true],
      ["What you can edit", "Words and pictures", "Every page"],
      ["Second language", false, true],
      ["Code and files are yours", true, true],
    ],
  },
  {
    name: "After launch",
    rows: [
      ["Fixes and small changes", "Two weeks", "Three months"],
      ["An hour to show you around", false, true],
    ],
  },
  {
    name: "Extras",
    rows: [
      ["Write the words", extra(spark.options, "words"), extra(hearth.options, "words")],
      ["Take bookings", extra(spark.options, "bookings"), true],
      ["Add a shop", extra(spark.options, "shop"), extra(hearth.options, "shop")],
    ],
  },
  {
    name: "Without extras",
    rows: [
      ["Price", money(spark.price), money(hearth.price)],
      ["Ready in", weeksOf(spark.weeks), weeksOf(hearth.weeks)],
    ],
  },
];

const questions = [
  {
    q: "When do I pay?",
    a: "Half on the first day, half when the site is live. If the plan does not convince you after week one, you pay for that week and we part as friends.",
  },
  {
    q: "What if it takes longer?",
    a: "If I am late, the price stays the same. If we both agree to add something, I tell you what it costs before I start on it.",
  },
  {
    q: "Can I start small and grow?",
    a: "Yes. If you move from Spark to Hearth within a year, what you paid for Spark comes off the price.",
  },
  {
    q: "What do I pay every month?",
    a: "Nothing to me. Hosting and your address are in your name and cost about as much as two coffees.",
  },
];

function Value({ value }: { value: Cell }) {
  if (typeof value === "string") return value;
  return value ? (
    <>
      <Check aria-hidden="true" className={s.yes} />
      <span className={s.srOnly}>Included</span>
    </>
  ) : (
    <>
      <Minus aria-hidden="true" className={s.no} />
      <span className={s.srOnly}>Not included</span>
    </>
  );
}

export default function PricingEmberPage() {
  return (
    <div className={`${s.root} ${sans.variable}`}>
      <header className={s.rim}>
        <a href="#top">Juno Ash</a>
        <a href="mailto:hello@junoash.example">hello@junoash.example</a>
      </header>
      <main id="top" className={s.page}>
        <div className={s.head}>
          <h1>One page or the whole site</h1>
          <p>
            I design and build websites alone, for one client at a time, at a price that stays put.
          </p>
        </div>
        <Packages>
          <section className={s.both} aria-labelledby="ember-both">
            <h2 id="ember-both" className={s.h2}>
              What is in each
            </h2>
            <table className={s.table}>
              <thead>
                <tr>
                  <td />
                  <th scope="col">Spark</th>
                  <th scope="col">Hearth</th>
                </tr>
              </thead>
              {groups.map((group) => (
                <tbody key={group.name}>
                  <tr className={s.group}>
                    <th scope="rowgroup" colSpan={3}>
                      {group.name}
                    </th>
                  </tr>
                  {group.rows.map(([name, a, b]) => (
                    <tr key={name}>
                      <th scope="row">{name}</th>
                      {[a, b].map((value, i) => (
                        <Fragment key={packs[i].id}>
                          <td data-pack={packs[i].name}>
                            <Value value={value} />
                          </td>
                        </Fragment>
                      ))}
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </section>
          <section className={s.asked} aria-labelledby="ember-asked">
            <h2 id="ember-asked" className={s.h2}>
              Before you ask
            </h2>
            <div>
              {questions.map((item, i) => (
                <details key={item.q} open={i === 0}>
                  <summary>
                    {item.q}
                    <span className={s.plus} aria-hidden="true" />
                  </summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </section>
        </Packages>
      </main>
      <footer className={s.rim}>
        <span>Next free start: 1 February</span>
        <a href="#top">Back to the top</a>
      </footer>
    </div>
  );
}
