import { Zalando_Sans, Zalando_Sans_Expanded } from "next/font/google";
import type { CSSProperties } from "react";
import { poseAt } from "./gait";
import { HorseShapes } from "./horse";
import { Level } from "./level";
import { Prices } from "./prices";
import { Ride } from "./ride";
import s from "./riding-school.module.css";
import { SchoolProvider } from "./school-context";
import { Week } from "./week";
import { Yard } from "./yard";

const display = Zalando_Sans_Expanded({ subsets: ["latin"] });
const body = Zalando_Sans({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#14264f",
  "--sec-muted": "#4b5a7b",
  "--sec-accent": "#173f9c",
  "--sec-accent-fg": "#ffffff",
  "--sec-meadow": "#e6f1d8",
  "--sec-hill": "#d3e6bd",
  "--sec-hill-far": "#dfedce",
  "--sec-grass": "#a8cf82",
  "--sec-tuft": "#6fa04c",
  "--sec-ribbon": "#ffcb2e",
  "--sec-ribbon-deep": "#e5a800",
  "--sec-line": "#cfd8e6",
  "--sec-deep": "#14306f",
  "--sec-deep-fg": "#ffffff",
  "--sec-deep-muted": "#cbd8f5",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const HOUR = [
  {
    from: 0,
    to: 12,
    name: "Meet",
    text: "Find a helmet that fits. Say hello to your horse, at the shoulder, not from behind.",
  },
  {
    from: 12,
    to: 20,
    name: "Lead",
    text: "Walk beside him through the yard. He learns your pace, you learn his.",
  },
  {
    from: 20,
    to: 28,
    name: "Up",
    text: "From the mounting block, with someone at his head. Stirrups, reins, breathe.",
  },
  {
    from: 28,
    to: 50,
    name: "Walk",
    text: "On the lead rein, then steering on your own around the arena. If you like, a few steps of trot.",
  },
  {
    from: 50,
    to: 60,
    name: "Thanks",
    text: "Down again, a scratch on the neck, and you lead him back to his hay.",
  },
];

const RULES = [
  { title: "You may always stop.", text: "Say halt, and the lesson halts. Nobody will ask why." },
  {
    title: "One teacher, four riders.",
    text: "Never more in a group, and a second pair of hands for every first hour.",
  },
  {
    title: "Every horse has a limit.",
    text: "We ask for your weight when you book, in private, and match you to a horse that carries it well.",
  },
  {
    title: "Tell us first.",
    text: "If you are pregnant, have a bad back or have been unwell, ask your doctor before you ride, and talk to us.",
  },
];

export default function RidingSchoolPage() {
  return (
    <SchoolProvider>
      <div className={s.root} style={theme} id="top">
        <svg className={s.symbols} aria-hidden="true" width="0" height="0">
          <symbol id="rs-horse" overflow="visible">
            <HorseShapes pose={poseAt(0, 0)} />
          </symbol>
        </svg>
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Fernhallow
          </a>
          <nav aria-label="Main">
            <a href="#horses">Horses</a>
            <a href="#level">Your level</a>
            <a href="#prices">Prices</a>
            <a href="#way">Way here</a>
          </nav>
          <a className={s.headerBook} href="#week">
            Book
          </a>
        </header>
        <main>
          <section className={s.hero}>
            <div className={s.intro}>
              <h1>
                Start at <br />a walk.
              </h1>
              <p>
                A riding school for first-timers and people coming back to it. Eight calm horses,
                small groups, a hill behind the yard.
              </p>
              <a className={s.button} href="#level">
                Find your first hour
              </a>
            </div>
            <Ride />
          </section>

          <section className={s.horses} id="horses">
            <div className={s.wrap}>
              <h2>Eight horses, from 11.2 to 16.3 hands</h2>
            </div>
            <Yard />
          </section>

          <section className={s.levels} id="level">
            <div className={s.wrap}>
              <h2>Three questions, one honest level</h2>
              <Level />
            </div>
          </section>

          <section className={`${s.wrap} ${s.hour}`} id="hour">
            <div className={s.hourHead}>
              <h2>Your first hour, minute by minute</h2>
              <p>Half of it is in the saddle. The other half is why the saddle part goes well.</p>
            </div>
            <ol>
              {HOUR.map((step) => (
                <li key={step.name} style={{ "--min": step.to - step.from } as CSSProperties}>
                  <span className={s.minute}>
                    {step.from}
                    <span className={s.hidden}> to {step.to} minutes</span>
                  </span>
                  <div>
                    <h3>{step.name}</h3>
                    <p>{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className={s.pricing} id="prices">
            <div className={s.wrap}>
              <h2>Ten lessons for the price of nine</h2>
              <Prices />
            </div>
          </section>

          <section className={`${s.wrap} ${s.wear}`} id="wear">
            <h2>Wear what you would garden in</h2>
            <div className={s.bring}>
              <h3>From your wardrobe</h3>
              <p>Long trousers without a thick inside seam</p>
              <p>Shoes or boots with a small heel, no trainers</p>
              <p>A warm layer you can take off</p>
              <p>Hair tied low, scarf left at home</p>
            </div>
            <div className={s.lend}>
              <svg
                viewBox="0 0 320 230"
                role="img"
                aria-label="A blue riding helmet with a yellow ribbon"
              >
                <path
                  className={s.strap}
                  d="M84 148C92 188 118 214 150 216C180 214 200 186 206 150"
                />
                <path
                  className={s.shell}
                  d="M40 148C34 74 84 22 154 22C222 22 266 70 268 140L268 150Z"
                />
                <path className={s.shellDark} d="M40 148L268 150L267 128C200 138 110 138 39 128Z" />
                <path
                  className={s.shellBand}
                  d="M140 22.6C152 21.6 164 22 176 23.8C190 60 196 98 196 134L160 135C160 98 154 58 140 22.6Z"
                />
                <path
                  className={s.shellDark}
                  d="M250 128C280 128 304 140 312 156C292 160 268 156 244 150Z"
                />
              </svg>
              <div>
                <h3>From us, at no charge</h3>
                <p>A helmet, fitted to your head each time</p>
                <p>A body protector, for anyone who wants one</p>
                <p>Boots from child 10 to adult 12</p>
              </div>
            </div>
          </section>

          <section className={s.safety} id="safety">
            <div className={s.wrap}>
              <h2>Horses are big animals, and riders sometimes fall off.</h2>
              <p className={s.safetyLead}>
                We cannot promise that it will not happen to you. We can tell you what we do about
                it.
              </p>
              <dl>
                {RULES.map((rule) => (
                  <div key={rule.title}>
                    <dt>{rule.title}</dt>
                    <dd>{rule.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          <section className={`${s.wrap} ${s.plan}`} id="week" tabIndex={-1}>
            <h2>The week of 12 April</h2>
            <p className={s.planNote}>The horses have Mondays off.</p>
            <Week />
          </section>

          <section className={s.way} id="way">
            <div className={s.wayText}>
              <h2>Follow the lane until it smells of hay</h2>
              <address>
                Fernhallow Farm, Sallow Lane
                <br />
                Nether Birkholt
                <br />
                <a href="tel:+441632960391">01632 960391</a>
                <br />
                <a href="mailto:yard@fernhallow.example">yard@fernhallow.example</a>
              </address>
              <p>
                Bus 14 stops at the mill. From there it is ten minutes on foot, over the bridge and
                uphill. Cars park in the field by the gate. Dogs wait at home, please.
              </p>
            </div>
            <svg
              className={s.map}
              viewBox="0 0 760 520"
              role="img"
              aria-label="Map: from the bus stop at the mill, over the bridge and up Sallow Lane to the farm"
              preserveAspectRatio="xMidYMid slice"
            >
              <rect className={s.mapField} width="760" height="520" />
              <path
                className={s.mapHill}
                d="M400 0C380 90 470 190 610 200C680 205 730 190 760 170V0Z"
              />
              <path
                className={s.river}
                d="M-20 300C120 250 190 330 290 350C420 376 470 470 560 540"
              />
              <path
                className={s.road}
                d="M120 540C130 450 150 420 210 390C280 340 300 300 380 280C470 258 500 220 530 150"
              />
              <path
                className={s.walk}
                d="M150 437C164 418 182 405 210 390C280 340 300 300 380 280C470 258 500 220 530 150"
              />
              <circle className={s.stop} cx="150" cy="437" r="13" />
              <path className={s.barn} d="M494 138V92L534 62L574 92V138Z" />
              <path className={s.door} d="M520 138V106H548V138Z" />
              <text x="176" y="458">
                Mill, bus 14
              </text>
              <text x="592" y="118">
                The yard
              </text>
              <text x="412" y="314">
                Sallow Lane
              </text>
            </svg>
          </section>
        </main>
        <footer className={`${s.wrap} ${s.footer}`}>
          <p>Fernhallow Riding School</p>
          <p>Tuesday to Sunday, 08:30 to 20:00</p>
          <a href="#top">Back to the meadow</a>
        </footer>
      </div>
    </SchoolProvider>
  );
}
