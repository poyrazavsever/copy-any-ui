import { ArrowDown } from "lucide-react";
import { Onest } from "next/font/google";
import type { CSSProperties } from "react";
import {
  clock,
  euros,
  LIFTS,
  liftsOpen,
  MIDDLE,
  metres,
  RUNS,
  runsOpen,
  SCHOOL,
  SUMMIT,
  totalKm,
  VILLAGE,
} from "./data";
import { Header } from "./header";
import { Hire } from "./hire";
import { Mountain } from "./mountain";
import { Passes } from "./passes";
import s from "./ski-resort.module.css";

const onest = Onest({ subsets: ["latin"], weight: ["400", "500", "700", "800"] });

const theme = {
  "--page-bg": "#ffffff",
  "--page-fg": "#0e2a47",
  "--page-muted": "#4a627b",
  "--page-accent": "#ff4b1f",
  "--page-accent-text": "#c62f08",
  "--page-accent-fg": "#0b2138",
  "--page-deep": "#0b3564",
  "--page-deep-fg": "#ffffff",
  "--page-deep-muted": "#bcd3ea",
  "--page-ice": "#e9f2fa",
  "--page-line": "#c5d6e6",
  "--page-sky-mid": "#3d82bf",
  "--page-sky-low": "#b9d8ef",
  "--page-run-blue": "#1668cf",
  "--page-run-red": "#cf1f35",
  "--page-run-black": "#161d27",
  "--font-display": onest.style.fontFamily,
  "--font-body": onest.style.fontFamily,
} as CSSProperties;

const HOURS = [9, 10, 11, 12, 13, 14, 15, 16];
const share = (hours: number) => `${(hours / 7) * 100}%`;

const HUTS = [
  {
    high: SUMMIT,
    name: "The Lookout",
    text: "A window, a bench and the best tea of your life. Barley soup until it runs out.",
    hours: "10:00 to 15:30",
  },
  {
    high: MIDDLE,
    name: "Middle House",
    text: "Cheese dumplings, chips for the table, and a shelf where children's gloves dry.",
    hours: "9:00 to 16:00",
  },
  {
    high: VILLAGE,
    name: "The Pond House",
    text: "Where Long Way Home ends. Stews, pancakes and the lamp on from four.",
    hours: "11:00 to 21:00",
  },
];

const TRIP = [
  { what: "Train", from: "Arnsbruck Central to Veltenau", minutes: 110 },
  { what: "Change", from: "The bus stop is by the platform", minutes: 8 },
  { what: "Bus 12", from: "Veltenau station to the gondola", minutes: 24 },
];
const tripMinutes = TRIP.reduce((sum, part) => sum + part.minutes, 0);
const TRAINS = [392, 452, 512];
const time = (minutes: number) => clock(minutes / 60);

const QUESTIONS = [
  [
    "What happens when the wind closes a lift?",
    "The status on this page changes first, then the board at the gondola. If fewer than three lifts run, we swap your day for another one this season.",
  ],
  [
    "Can one of us stay down with the baby?",
    "Yes. Two adults can share one pass from the same desk and take turns. Ask for a parents' pass when you collect.",
  ],
  [
    "Do we need to book ski school?",
    "Children's groups fill up in the February holidays, so book those a week ahead. The rest of the winter, the evening before is fine.",
  ],
  [
    "Is there something for people who do not ski?",
    "Both gondolas take walkers, and a cleared path runs for two kilometres around the middle station. A walker's return costs €24.",
  ],
] as const;

export default function SkiResortPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <Header />
      <main>
        <section className={s.hero} aria-labelledby="hero-title">
          <h1 id="hero-title">
            Six lifts, one mountain, <span>everyone back for soup.</span>
          </h1>
          <div className={s.ridge}>
            {/* Photo: Wikimedia Commons, DimiTalen, CC0 */}
            {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
            <img
              src="/blocks/ski-resort/ridge.webp"
              alt="A long mountain ridge under fresh snow"
              width={2200}
              height={820}
              fetchPriority="high"
            />
          </div>
          <div className={s.today}>
            <p className={s.date}>
              Saturday <br />
              16 January
            </p>
            <dl>
              <div>
                <dt>Snow in the village</dt>
                <dd>
                  45 <small>cm</small>
                </dd>
              </div>
              <div>
                <dt>Snow on top</dt>
                <dd>
                  160 <small>cm</small>
                </dd>
              </div>
              <div>
                <dt>Lifts open</dt>
                <dd>
                  {liftsOpen} <small>of {LIFTS.length}</small>
                </dd>
              </div>
            </dl>
            <a className={s.cta} href="#passes">
              Passes from €23
              <ArrowDown size={20} aria-hidden="true" />
            </a>
          </div>
        </section>

        <section className={s.mountain} id="mountain" aria-labelledby="mountain-title">
          <Mountain />
        </section>

        <section className={s.lifts} aria-labelledby="lifts-title">
          <h2 id="lifts-title">
            {totalKm} km of runs, {runsOpen} of {RUNS.length} open
          </h2>
          <ul>
            {LIFTS.map((lift) => (
              <li key={lift.id} data-open={lift.open}>
                <b>{lift.name}</b>
                <span>
                  {lift.kind}, {lift.minutes} min
                </span>
                <em>{lift.open ? "Open" : "Closed, wind"}</em>
              </li>
            ))}
          </ul>
        </section>

        <Passes />

        <section className={s.school} id="school" aria-labelledby="school-title">
          <div className={s.schoolHead}>
            <h2 id="school-title">Ski school, hour by hour</h2>
            <p>Everybody meets at the red flag beside the Mouse carpet. Prices are for one day.</p>
          </div>
          <div className={s.table}>
            <div className={s.hours} aria-hidden="true">
              {HOURS.map((hour) => (
                <span key={hour} style={{ left: share(hour - 9) }}>
                  {hour}
                </span>
              ))}
            </div>
            <ul>
              {SCHOOL.map((group) => (
                <li key={group.name}>
                  <p className={s.group}>
                    <b>{group.name}</b>
                    <span>{group.who}</span>
                    <span className={s.times}>
                      {group.times
                        .map(([from = 0, to = 0]) => `${clock(from)} to ${clock(to)}`)
                        .join(group.name === "Just you" ? " or " : " and ")}
                    </span>
                  </p>
                  <div className={s.lane} aria-hidden="true">
                    {group.times.map(([from = 0, to = 0]) => (
                      <span key={from} style={{ left: share(from - 9), width: share(to - from) }}>
                        <i>{clock(from)}</i>
                        <i>{clock(to)}</i>
                      </span>
                    ))}
                  </div>
                  <p className={s.price}>{euros(group.price)}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <Hire />

        <section className={s.eat} id="eat" aria-labelledby="eat-title">
          <div className={s.eatPhoto}>
            {/* Photo: Unsplash, Ian Keefe */}
            {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
            <img
              src="/blocks/ski-resort/lodge.webp"
              alt="A timber lodge with its lamp lit, beside a dark pond and snowy firs"
              width={933}
              height={1400}
              loading="lazy"
            />
          </div>
          <div className={s.eatText}>
            <h2 id="eat-title">Lunch at three heights</h2>
            <ol>
              {HUTS.map((hut) => (
                <li key={hut.name}>
                  <p className={s.high}>{metres(hut.high)}</p>
                  <div>
                    <h3>{hut.name}</h3>
                    <p>{hut.text}</p>
                    <p className={s.open}>{hut.hours}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className={s.travel} id="travel" aria-labelledby="travel-title">
          <h2 id="travel-title">Leave the car at home</h2>
          <p className={s.travelLead}>
            {Math.floor(tripMinutes / 60)} hours {tripMinutes % 60} from the city to the gondola
            door. Skis travel free, and your pass is your bus ticket.
          </p>
          <ol className={s.trip}>
            {TRIP.map((part) => (
              <li key={part.what} style={{ "--share": part.minutes } as CSSProperties}>
                <b>{part.what}</b>
                <span>{part.from}</span>
                <em>{part.minutes} min</em>
              </li>
            ))}
          </ol>
          <div className={s.trains}>
            <table>
              <caption>Morning trains, every day</caption>
              <thead>
                <tr>
                  <th scope="col">Leave the city</th>
                  <th scope="col">At the gondola</th>
                </tr>
              </thead>
              <tbody>
                {TRAINS.map((leave) => (
                  <tr key={leave}>
                    <td>{time(leave)}</td>
                    <td>{time(leave + tripMinutes)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>
              Going home, bus 12 leaves the gondola at 38 minutes past every hour. The last one that
              meets the train is at 18:38.
            </p>
          </div>
        </section>

        <section className={s.questions} aria-labelledby="questions-title">
          <h2 id="questions-title">Before you pack</h2>
          <div>
            {QUESTIONS.map(([question, answer], index) => (
              <details key={question} open={index === 0}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className={s.footer}>
        <p className={s.last}>First gondola up 8:30. Last one down 16:15.</p>
        <div>
          <p>
            Veltenalp Lifts
            <br />
            Gondola Square 1, Veltenau
          </p>
          <p>
            <a href="mailto:hello@veltenalp.example">hello@veltenalp.example</a>
          </p>
          <p>Open daily, 12 December to 5 April</p>
        </div>
      </footer>
    </div>
  );
}
