import { Jost, Open_Sans } from "next/font/google";
import { Flight } from "./flight";
import s from "./pricing-flight.module.css";
import { Land } from "./sky";

const display = Jost({ subsets: ["latin"], variable: "--font-flight-display" });
const body = Open_Sans({ subsets: ["latin"], variable: "--font-flight-body" });

const questions = [
  {
    q: "What counts as one call?",
    a: "One request to the API: a map tile, a forecast for one place, or one alert. A normal phone screen of map is about twelve tiles.",
  },
  {
    q: "What happens when I go over?",
    a: "Paid plans keep working and you pay for each extra thousand. The free plan stops until the first of the next month. We email you at 80 percent.",
  },
  {
    q: "Can I set a limit on my bill?",
    a: "Yes. Pick an amount in dollars and calls stop when you reach it. You can lift it again in the same minute.",
  },
  {
    q: "Where does the weather come from?",
    a: "Public weather services, ship reports and about nine hundred stations of our own, checked against each other every minute.",
  },
];

export default function PricingFlightPage() {
  return (
    <div className={`${s.root} ${display.variable} ${body.variable}`}>
      <main>
        <Flight>
          <header className={s.nav}>
            <a href="#top" className={s.brand}>
              <svg viewBox="0 0 28 28" aria-hidden="true">
                <path d="M2 12 26 3 11 16Z" />
                <path d="M11 16 26 3 19 25Z" opacity=".65" />
              </svg>
              Loftmap
            </a>
            <nav aria-label="Main">
              <a href="#docs">Docs</a>
              <a href="#questions">Questions</a>
              <a href="#sign-in">Sign in</a>
            </nav>
          </header>
          <h1 className={s.title}>Pay for how high you fly</h1>
        </Flight>

        <section id="questions" className={s.questions} aria-labelledby="flight-questions">
          <h2 id="flight-questions">Before you take off</h2>
          <dl>
            {questions.map((x) => (
              <div key={x.q}>
                <dt>{x.q}</dt>
                <dd>{x.a}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>

      <footer className={s.end}>
        <Land className={s.endLand} />
        <p>
          Start on the ground.
          <br /> The first 5,000 calls are free.
        </p>
        <a href="#sign-in" className={s.endLink}>
          Get a key
        </a>
      </footer>
    </div>
  );
}
