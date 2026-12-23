"use client";

import { ArrowRight, Menu, Plus, X } from "lucide-react";
import { useState } from "react";
import { Bill } from "./bill";
import { days, hero, rest, routes, type Time } from "./data";
import s from "./festival.module.css";
import { Tickets } from "./tickets";

const links = [
  ["#line-up", "Line-up"],
  ["#tickets", "Tickets"],
  ["#travel", "Getting here"],
] as const;

const acts =
  days.length * 2 +
  rest.day.mid.length +
  rest.day.small.length +
  rest.night.mid.length +
  rest.night.small.length;
const numbers = [
  [String(acts), "Acts on the bill"],
  ["4", "Stages, two that open at dusk"],
  ["3", "Days, 9 to 11 July"],
  ["1", "Lake, 19° in July"],
] as const;

const stars = [
  [6, 12, 2],
  [13, 58, 1.5],
  [21, 22, 1.5],
  [29, 9, 2.5],
  [37, 34, 1.5],
  [44, 14, 2],
  [52, 6, 1.5],
  [71, 10, 2],
  [79, 44, 1.5],
  [84, 7, 2.5],
  [90, 62, 1.5],
  [94, 24, 2],
  [97, 48, 1.5],
  [3, 82, 1.5],
] as const;

function Thing({ id, alt, w, h }: { id: string; alt: string; w: number; h: number }) {
  return (
    <span className={`${s.thing} ${s[id]}`}>
      {(["day", "night"] as const).map((t) => (
        // biome-ignore lint/performance/noImgElement: two local webp layers that crossfade
        <img
          key={t}
          data-lit={t}
          src={`/pages/festival/${id}-${t}.webp`}
          alt={t === "day" ? alt : ""}
          width={w}
          height={h}
        />
      ))}
    </span>
  );
}

export function Festival() {
  const [time, setTime] = useState<Time>("day");
  const [menu, setMenu] = useState(false);
  const [route, setRoute] = useState<string | null>(routes[0].name);
  const flip = () => setTime((t) => (t === "day" ? "night" : "day"));

  return (
    <div className={s.root} data-time={time}>
      <header className={s.header}>
        <a href="#top" className={s.logo}>
          <i aria-hidden />
          Understory
        </a>
        <nav
          id="understory-menu"
          className={s.nav}
          data-open={menu || undefined}
          aria-label="Main"
          onKeyDown={(e) => e.key === "Escape" && setMenu(false)}
        >
          {links.map(([href, label]) => (
            <a key={href} href={href} onClick={() => setMenu(false)}>
              {label}
            </a>
          ))}
        </nav>
        <a href="#tickets" className={`${s.pill} ${s.top}`}>
          Tickets from €79
        </a>
        <button
          type="button"
          className={s.burger}
          aria-expanded={menu}
          aria-controls="understory-menu"
          aria-label="Menu"
          onClick={() => setMenu((v) => !v)}
        >
          {menu ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>
      </header>

      <main>
        <section id="top" className={s.hero} aria-labelledby="fest-title">
          <div className={s.sky}>
            <div className={s.stars} aria-hidden>
              {stars.map(([x, y, r]) => (
                <i key={x} style={{ left: `${x}%`, top: `${y}%`, width: r * 2, height: r * 2 }} />
              ))}
            </div>
            <button
              type="button"
              className={s.disc}
              aria-label={time === "day" ? "Set the sun" : "Raise the sun"}
              onClick={flip}
            >
              {(["day", "night"] as const).map((t) => (
                <span key={t} className={s.orb} data-orb={t} aria-hidden={t !== time}>
                  <span>{hero[t].place}</span>
                  <strong>{hero[t].big}</strong>
                  <span className={s.under}>{hero[t].under}</span>
                  <em>{t === "day" ? "Tap to set the sun" : "Tap for morning"}</em>
                </span>
              ))}
            </button>
          </div>
          <Thing id="speaker" alt="Walnut loudspeaker" w={820} h={820} />
          <Thing id="phones" alt="Black and yellow headphones" w={620} h={620} />
          <Thing id="tent" alt="Small orange ridge tent" w={820} h={623} />
          <div className={s.lead}>
            <p>
              <b>Three days, four stages</b> and one very old forest. Pitch your tent under the
              pines and stay up for the sets that start at dusk.
            </p>
            <div>
              <a href="#tickets" className={s.pill}>
                Get tickets <ArrowRight aria-hidden />
              </a>
              <a href="#line-up" className={`${s.pill} ${s.line}`}>
                See the line-up
              </a>
            </div>
          </div>
          <h1 id="fest-title" className={s.title}>
            Understory
          </h1>
        </section>

        <section className={s.numbers} aria-label="In numbers">
          <dl>
            {numbers.map(([n, what]) => (
              <div key={what}>
                <dt>{what}</dt>
                <dd>{n}</dd>
              </div>
            ))}
          </dl>
        </section>

        <Bill time={time} setTime={setTime} />
        <Tickets time={time} />

        <section id="travel" className={s.travel} aria-labelledby="travel-title">
          <h2 id="travel-title">Getting here</h2>
          <div className={s.routes}>
            {routes.map((r) => {
              const on = route === r.name;
              const id = r.name.replaceAll(" ", "-").toLowerCase();
              return (
                <div key={r.name} data-open={on || undefined}>
                  <h3>
                    <button
                      type="button"
                      aria-expanded={on}
                      aria-controls={id}
                      onClick={() => setRoute(on ? null : r.name)}
                    >
                      {r.name}
                      <Plus aria-hidden />
                    </button>
                  </h3>
                  <div id={id} className={s.fold} inert={!on}>
                    <p>{r.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className={s.footer}>
        <div className={s.footSun} aria-hidden />
        <p className={s.footBig}>See you under the trees</p>
        <div className={s.footRow}>
          <p>Ashmere Forest, 9 to 11 July 2027. Dogs stay home, kids under 12 come free.</p>
          <nav aria-label="Footer">
            {links.map(([href, label]) => (
              <a key={href} href={href}>
                {label}
              </a>
            ))}
            <a href="mailto:hello@understory.example">hello@understory.example</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
