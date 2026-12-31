import { Familjen_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import { Booking } from "./booking";
import s from "./coworking-desks.module.css";

const grotesk = Familjen_Grotesk({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });

const theme = {
  "--page-bg": "#eff1ee",
  "--page-paper": "#ffffff",
  "--page-fg": "#12332f",
  "--page-muted": "#4d6460",
  "--page-line": "#c8d0cc",
  "--page-accent": "#ff7b5f",
  "--page-accent-fg": "#12332f",
  "--page-pine": "#0e3d38",
  "--page-pine-floor": "#164b45",
  "--page-pine-line": "#7da39c",
  "--page-pine-soft": "#2b625b",
  "--page-chalk": "#eef4f0",
  "--page-lamp": "#ffe9c4",
  "--font-display": grotesk.style.fontFamily,
  "--font-body": grotesk.style.fontFamily,
} as CSSProperties;

const hours = [
  { at: 8, time: "8.00", title: "Doors and the first kettle", text: "The quiet room fills first." },
  {
    at: 10.5,
    time: "10.30",
    title: "Bread comes up the stairs",
    text: "From the bakery next door, on the house.",
  },
  {
    at: 13,
    time: "13.00",
    title: "Lunch, away from the desk",
    text: "One long table and no laptops on it.",
  },
  { at: 15, time: "15.00", title: "The phone hour", text: "Make your calls in the big room now." },
  { at: 18, time: "18.00", title: "Lamps off", text: "Everybody goes home, and so do we." },
];

const passes = {
  names: ["One day", "Ten days", "Every day"],
  prices: ["£20", "£170", "£240"],
  rows: [
    ["What a day costs", "£20", "£17", "£12 over 20 days"],
    ["How long it lasts", "That day", "Six months", "A month at a time"],
    ["Which desk", "Any free one", "Any free one", "The same one, if you like"],
    ["Meeting rooms", "By the hour", "2 hours a month", "6 hours a month"],
    ["Locker and post", "No", "Locker", "Both"],
  ],
};

const rules = [
  "Phone calls in the big room, never in the quiet one.",
  "Wash the cup you used, and one more.",
  "Dogs are welcome on Fridays.",
  "Leave the desk as empty as you found it.",
  "Last one out turns off the lamps.",
];

export default function CoworkingDesksPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <header className={s.header}>
        <a className={s.brand} href="#top">
          Hatchway
        </a>
        <nav aria-label="Main">
          <a href="#rooms">Rooms</a>
          <a href="#passes">Passes</a>
          <a href="#find">Find us</a>
        </nav>
      </header>

      <main>
        <section className={s.hero} aria-labelledby="desk-title">
          <h1 id="desk-title">A desk for today</h1>
          <Booking />
        </section>

        <section className={s.day} aria-labelledby="day-title">
          <h2 id="day-title">Ten hours, five small habits</h2>
          <ol>
            {hours.map((h) => (
              <li key={h.time} style={{ "--at": (h.at - 8) / 10 } as CSSProperties}>
                <time>{h.time}</time>
                <div>
                  <h3>{h.title}</h3>
                  <p>{h.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className={s.rooms} id="rooms" aria-labelledby="rooms-title">
          <figure className={s.front}>
            {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
            <img
              src="/blocks/coworking-desks/front-room.webp"
              alt="A long bright room with a pale sofa, a timber wall and glass doors to a terrace"
              loading="lazy"
            />
            <figcaption>
              <b>The front room</b>
              Sofas, daylight and a terrace. Come here when the desk stops working.
            </figcaption>
          </figure>
          <h2 id="rooms-title">And when you need to get up</h2>
          <figure className={s.lounge}>
            {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
            <img
              src="/blocks/coworking-desks/lounge.webp"
              alt="Upholstered armchairs in a dim lounge with small table lamps"
              loading="lazy"
            />
            <figcaption>
              <b>The dark lounge</b>
              Armchairs and low lamps, for reading and long thoughts.
            </figcaption>
          </figure>
          <figure className={s.kitchenPhoto}>
            {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
            <img
              src="/blocks/coworking-desks/kitchen.webp"
              alt="White kitchen with an island, four wooden stools and three black lamps"
              loading="lazy"
            />
            <figcaption>
              <b>The kitchen</b>
              Four stools, one oven, coffee and tea all day.
            </figcaption>
          </figure>
        </section>

        <section className={s.passes} id="passes" aria-labelledby="passes-title">
          <h2 id="passes-title">Three passes, no joining fee</h2>
          {/* biome-ignore lint/a11y/noNoninteractiveTabindex: the table scrolls sideways on small screens */}
          <section className={s.tableBox} tabIndex={0} aria-label="Passes compared">
            <table>
              <thead>
                <tr>
                  <td />
                  {passes.names.map((name, i) => (
                    <th scope="col" key={name}>
                      {name}
                      <b>{passes.prices[i]}</b>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {passes.rows.map(([label, ...cells]) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    {cells.map((cell, i) => (
                      <td key={passes.names[i]}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <p>
            Only here for a moment? A desk is £4 an hour, and after five hours it stops counting.
          </p>
        </section>

        <section className={s.rules} aria-labelledby="rules-title">
          <h2 id="rules-title">House rules, all five</h2>
          <ol>
            {rules.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ol>
        </section>

        <section className={s.find} id="find" aria-labelledby="find-title">
          <div>
            <h2 id="find-title">Four minutes from the station</h2>
            <p>
              Out of the main doors, over the river, second left. Lantern Yard is the archway after
              the bakery. We are up one flight of stairs, and there is a lift behind the blue door.
            </p>
            <address>
              Hatchway, 14 Lantern Yard, Norwich
              <br />
              <a href="tel:+441632960281">01632 960281</a>
              <a href="mailto:desk@hatchway.example">desk@hatchway.example</a>
            </address>
            <p>Monday to Friday 8.00 to 18.00, Saturday 9.00 to 14.00.</p>
          </div>
          <svg
            viewBox="0 0 760 520"
            role="img"
            aria-label="Map: from the station over the river, second street on the left, to Lantern Yard"
          >
            <path className={s.blocks} d="M0 0H760V520H0Z" />
            <path className={s.river} d="M-20 395C160 330 260 400 420 372S650 300 790 330" />
            <path
              className={s.streets}
              d="M600 540V-20M600 250H-20M600 105H-20M330 105V-20M330 250V105M130 250V-20M600 170H780M430 540V372M130 540V250"
            />
            <path className={s.walk} pathLength={1} d="M600 470V105H400" />
            <circle className={s.stop} cx={600} cy={470} r={13} />
            <circle className={s.goal} cx={392} cy={105} r={22} />
            <text x={576} y={478} textAnchor="end">
              Station
            </text>
            <text x={392} y={66} textAnchor="middle">
              Hatchway
            </text>
            <text className={s.riverName} x={205} y={384}>
              River
            </text>
          </svg>
        </section>
      </main>

      <footer className={s.footer}>
        <p>Hatchway is run by the four people who built its desks.</p>
        <a href="#plan">Pick a desk</a>
      </footer>
    </div>
  );
}
