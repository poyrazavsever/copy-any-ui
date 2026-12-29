import { Mukta, Solway } from "next/font/google";
import type { CSSProperties } from "react";
import { Sprite } from "./art";
import s from "./garden-centre.module.css";
import { Header, Hero, Plan } from "./hero";
import { PHONE, PHONE_LINK } from "./plants";
import { Compost, Month, ToolWall, Trolley } from "./shop";
import { GardenProvider } from "./store";

const display = Solway({ subsets: ["latin"], weight: ["400", "500"] });
const body = Mukta({ subsets: ["latin"], weight: ["400", "600"] });

const theme = {
  "--sec-bg": "#f7f8f2",
  "--sec-fg": "#3b2316",
  "--sec-muted": "#6f5747",
  "--sec-accent": "#b8106f",
  "--sec-accent-fg": "#ffffff",
  "--sec-accent-deep": "#8f0a55",
  "--sec-line": "#d3cfc2",
  "--sec-field": "#ffffff",
  "--sec-moss": "#4a5f25",
  "--sec-moss-deep": "#3a4c1b",
  "--sec-moss-pale": "#dfe5cd",
  "--sec-on-dark": "#f7f8f2",
  "--sec-sand": "#7d5b38",
  "--sec-loam": "#432b1e",
  "--sec-clay": "#6f3d2b",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const MENU = [
  { name: "Cheese scone, warm from ten", price: "3.40" },
  { name: "Leek and potato soup, bread and butter", price: "6.80" },
  { name: "Lemon and thyme cake", price: "3.90" },
  { name: "Pot of tea for one", price: "2.80" },
  { name: "Coffee, any way you like it", price: "3.20" },
];

const SEASONS = [
  { name: "Spring", months: "March to May", open: 8.5, close: 18 },
  { name: "Summer", months: "June to August", open: 8.5, close: 19 },
  { name: "Autumn", months: "September to November", open: 9, close: 17 },
  { name: "Winter", months: "December to February", open: 9, close: 16 },
];

const DAY = { from: 8, to: 20 };
const share = (hour: number) => `${((hour - DAY.from) / (DAY.to - DAY.from)) * 100}%`;
const clock = (hour: number) => `${Math.floor(hour)}:${hour % 1 ? "30" : "00"}`;

function CafeTable() {
  return (
    <svg className={s.table} viewBox="0 0 640 330" aria-hidden="true">
      <use href="#gc-cranesbill" x="26" y="50" width="210" height="140" />
      <path d="M72 184h118v26H72Z" fill="#a8532f" />
      <path d="M80 210h102l-14 98H94Z" fill="#c06a40" />
      <path d="M150 210h32l-14 98h-26Z" fill="#a8532f" />
      <path
        d="M476 190Q540 186 534 226Q528 262 468 260"
        fill="none"
        stroke="#dfe5cd"
        strokeWidth="15"
      />
      <path d="M318 170h166q2 92-50 126H368Q316 262 318 170Z" fill="#dfe5cd" />
      <path d="M440 170h44q2 92-50 126h-34q42-40 40-126Z" fill="#c3cda6" />
      <path d="M326 176h150q0 8-2 14H328q-2-6-2-14Z" fill="#8a4a24" />
      <path d="M284 296h234q-8 12-32 12H316q-24 0-32-12Z" fill="#c3cda6" />
    </svg>
  );
}

export default function GardenCentrePage() {
  return (
    <GardenProvider>
      <div className={s.root} style={theme}>
        <Sprite />
        <Header />
        <main>
          <Hero />
          <Plan />
          <Month />
          <ToolWall />
          <Compost />

          <section className={s.cafe} id="cafe" aria-labelledby="cafe-title">
            <CafeTable />
            <div className={s.menu}>
              <h2 id="cafe-title">Sit down, your knees have earned it</h2>
              <ul>
                {MENU.map((m) => (
                  <li key={m.name}>
                    <span>{m.name}</span>
                    <b>£{m.price}</b>
                  </li>
                ))}
              </ul>
              <p>
                In the old glasshouse, behind the ferns. The kitchen shuts an hour before the gates.
                Muddy boots and dogs are fine.
              </p>
            </div>
          </section>

          <section className={s.returns} aria-labelledby="returns-title">
            <h2 id="returns-title">If it dies, bring it back</h2>
            <div>
              <p>
                Hardy plants are promised for a year. Bring what is left of it and the receipt, and
                we will give you another. We only ask how it was watered so the next one does
                better.
              </p>
              <p>
                Tomatoes, bedding and houseplants are different. If one was poorly when you bought
                it, come back within two weeks.
              </p>
            </div>
          </section>

          <Trolley />

          <section className={s.hours} id="hours" aria-labelledby="hours-title">
            <h2 id="hours-title">We keep the sun’s hours</h2>
            <ul className={s.seasons}>
              {SEASONS.map((x) => (
                <li key={x.name}>
                  <p>
                    <strong>{x.name}</strong>
                    <span>{x.months}</span>
                  </p>
                  <div className={s.day}>
                    <span
                      style={
                        {
                          "--from": share(x.open),
                          "--long": `${((x.close - x.open) / (DAY.to - DAY.from)) * 100}%`,
                        } as CSSProperties
                      }
                    >
                      <time>{clock(x.open)}</time>
                      <span className={s.hidden}> to </span>
                      <time>{clock(x.close)}</time>
                    </span>
                  </div>
                </li>
              ))}
            </ul>
            <div className={s.find}>
              <p>
                Those are Monday to Saturday. Sundays are 10:00 to 16:00 all year. Closed on 25 and
                26 December and on 1 January.
              </p>
              <address>
                Mossop’s Garden Centre
                <br />
                Pudding Hill, Nether Cawdle
              </address>
              <p>
                <a href={PHONE_LINK}>{PHONE}</a>
                <a href="mailto:hello@mossops.example">hello@mossops.example</a>
              </p>
              <p>Free parking for 60 cars. The 14 bus stops at the gate.</p>
            </div>
          </section>
        </main>
      </div>
    </GardenProvider>
  );
}
