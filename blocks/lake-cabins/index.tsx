import { Instrument_Sans, Work_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { Doors, SeasonSwitch, StayProvider } from "./doors";
import s from "./lake-cabins.module.css";
import { Facts, Nights, Walk } from "./nights";

const display = Instrument_Sans({ subsets: ["latin"], axes: ["wdth"] });
const body = Work_Sans({ subsets: ["latin"] });

const theme = {
  "--page-bg": "#f3f6f5",
  "--page-fg": "#12322b",
  "--page-muted": "#4d655e",
  "--page-line": "#cbd7d3",
  "--page-sheet": "#ffffff",
  "--page-accent": "#b2431b",
  "--page-accent-fg": "#ffffff",
  "--page-accent-soft": "#f8e4da",
  "--page-deep": "#0f2a24",
  "--page-deep-fg": "#f3f6f5",
  "--page-shade": "rgba(9, 28, 23, 0.82)",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const facts = [
  { what: "Sleeps", is: ["4", "2", "4", "6"] },
  { what: "Beds", is: ["1 double, 1 bunk", "1 double", "2 doubles", "2 doubles, 2 singles"] },
  { what: "Heat", is: ["Wood stove", "Wood stove", "Wood stove", "Two stoves"] },
  {
    what: "Water",
    is: ["Hot shower", "Cold tap, outdoor shower", "Hot shower", "Hot shower, sauna"],
  },
  { what: "Toilet", is: ["Inside", "20 steps away", "Inside", "Two, inside"] },
  { what: "Power", is: ["Sockets", "Lamps only", "Sockets", "Sockets"] },
  { what: "Dog", is: ["No, open water", "Yes", "Yes, sheep near", "Yes"] },
];

const day = [
  ["7.10", "The water is flat. Swim now, regret nothing."],
  ["9.30", "Coffee on the step. The bread is from yesterday, so toast it."],
  ["14.00", "Row to the far side. Forty minutes if you both pull."],
  ["21.00", "Feed the stove once more and leave the lamp off."],
];

const bring = [
  "Shoes that may get wet",
  "A torch for each person",
  "Food for the first evening",
  "A warm layer, in July too",
];
const there = [
  "Firewood and matches",
  "Pans, plates, sharp knives",
  "Oil, salt, tea and coffee",
  "A boat and life jackets",
];

const rules = [
  "Quiet on the water after ten.",
  "Fires in the stove or the stone ring, nowhere else.",
  "Children wear a life jacket on the jetty.",
  "What you carry in, you carry out.",
  "Leave a full log basket for the next people.",
];

export default function LakeCabinsPage() {
  return (
    <StayProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Averin Water
          </a>
          <nav aria-label="Page">
            <a href="#cabins">Cabins</a>
            <a href="#way">Getting here</a>
            <a href="#rules">Rules</a>
            <a href="#nights">Free nights</a>
          </nav>
        </header>

        <main>
          <section className={s.hero}>
            <div className={s.heroTop}>
              <h1>Four cabins, one lake</h1>
              <SeasonSwitch label="Prices for" />
            </div>
            <Doors />
          </section>

          <section className={s.booking} id="nights" aria-labelledby="nights-title">
            <div className={s.bookingTop}>
              <h2 id="nights-title">Pick your nights</h2>
              <p>Two nights or more. Arrive after three, leave by eleven.</p>
            </div>
            <Nights />
          </section>

          <section className={s.plain} id="cabins" aria-labelledby="plain-title">
            <h2 id="plain-title">What is inside, and what is not</h2>
            <Facts rows={facts} />
          </section>

          <section className={s.dayByLake} aria-labelledby="day-title">
            {/* biome-ignore lint/performance/noImgElement: plain local webp */}
            <img
              src="/blocks/lake-cabins/fog.webp"
              alt="Fog moving through a dark spruce forest"
              width={1400}
              height={933}
              loading="lazy"
            />
            <div>
              <h2 id="day-title">Nothing on the list today</h2>
              <ol>
                {day.map(([time, what]) => (
                  <li key={time}>
                    <time>{time}</time>
                    <p>{what}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section className={s.way} id="way" aria-labelledby="way-title">
            <div>
              <h2 id="way-title">The last part is on foot</h2>
              <p>
                There is no road along the shore. These are the minutes of a calm walk with a bag,
                counted at eighty metres a minute.
              </p>
            </div>
            <Walk />
          </section>

          <section className={s.pack} aria-labelledby="pack-title">
            <h2 id="pack-title">Pack half of it</h2>
            <div>
              <h3>Bring</h3>
              <ul>
                {bring.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Already there</h3>
              <ul>
                {there.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          </section>

          <section className={s.rules} id="rules" aria-labelledby="rules-title">
            {/* biome-ignore lint/performance/noImgElement: plain local webp */}
            <img
              src="/blocks/lake-cabins/tarn.webp"
              alt="A green lake under grey mountains in clear light"
              width={1600}
              height={988}
              loading="lazy"
            />
            <div>
              <h2 id="rules-title">Five rules keep it this way</h2>
              <ol>
                {rules.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ol>
            </div>
          </section>
        </main>

        <footer className={s.footer}>
          <p>Averin Water, Boathouse Track 2</p>
          <a href="mailto:keys@averinwater.example">keys@averinwater.example</a>
          <a href="tel:+441632960526">01632 960526</a>
          <p>Change of plan? Free until 14 days before.</p>
        </footer>
      </div>
    </StayProvider>
  );
}
