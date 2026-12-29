import type { CSSProperties, ReactNode } from "react";
import { STOPS } from "./data";
import s from "./nursery-day.module.css";
import { BootRow, Breakfast, Garden, Goodbye, Lunch, Nap, Story } from "./scenes";
import { TravellingCoat } from "./shell";

type Scene = {
  /** Side of the text on wide screens. */
  side: "left" | "right";
  /** Where the text starts, in percent of the width. Only for the right side. */
  start?: number;
  /** Peg position over the picture in percent: wide, then phone. */
  peg: [number, number];
  /** Which part of the picture a phone shows, 0 is its left end and 1 its right end. */
  focus: number;
  art: ReactNode;
  text: string;
  fact: string;
};

const SCENES: Scene[] = [
  {
    side: "right",
    start: 60,
    peg: [91.5, 83],
    focus: 0.14,
    art: <Breakfast />,
    text: "Porridge, fruit and toast. The small jug is for pouring your own milk, the cloth is for just after.",
    fact: "Breakfast is part of the fee. Come before 8:45 if your child wants some.",
  },
  {
    side: "left",
    peg: [42.1, 17],
    focus: 0.8,
    art: <Garden />,
    text: "Out in all weather except lightning. From down here a puddle is a lake, and a snail is company.",
    fact: "We have waterproofs in every size. Please bring wellies that can live here.",
  },
  {
    side: "right",
    start: 63,
    peg: [54.5, 87],
    focus: 0.06,
    art: <Nap />,
    text: "Same mat, same blanket, same corner. Anyone who is not sleepy looks at books next door.",
    fact: "We put children down on their backs and look at each one every ten minutes.",
  },
  {
    side: "left",
    peg: [93, 88.5],
    focus: 0.94,
    art: <Lunch />,
    text: "Everyone eats the same, at the same table, grown-ups too. Some of it reaches the floor.",
    fact: "Cooked in our own kitchen. At pick-up we tell you what was eaten and what was not.",
  },
  {
    side: "right",
    start: 64,
    peg: [9.5, 88],
    focus: 0.3,
    art: <Story />,
    text: "One armchair and one book. It is usually yesterday's book, because it was good yesterday.",
    fact: "Borrow any book on Friday and bring it back on Monday.",
  },
  {
    side: "left",
    peg: [44, 14],
    focus: 0.82,
    art: <Goodbye />,
    text: "At two foot six you know everybody by their shoes. Those ones, there, are yours.",
    fact: "Collect any time from 15:45. After 17:30 it is £5 for every ten minutes begun.",
  },
];

export function Day() {
  const first = STOPS[0];
  return (
    <div className={s.day} id="day">
      <section
        className={s.hero}
        id={first.id}
        aria-labelledby="nd-title"
        style={{ "--light": first.light, "--to": first.to } as CSSProperties}
      >
        <div className={s.sunlight} aria-hidden="true" />
        <h1 id="nd-title">
          A day at <span>two foot six</span>
        </h1>
        <div className={s.lead}>
          <p>
            The Low Door is a day nursery in Tarrowby for children from one to four. Open Monday to
            Friday, 7:30 to 17:30, from £66 a day with all meals.
          </p>
          <a className={s.button} href="#visit">
            Ask for a visit
          </a>
        </div>
        <ol className={s.rail} aria-label="Seven stops in the day">
          {STOPS.map((stop, i) => (
            <li key={stop.id}>
              <a href={`#${stop.id}`}>
                <span>{stop.time}</span>
                <span className={s.srOnly}> {stop.name}</span>
              </a>
              <i className={s.knob} data-peg={i === 0 ? "" : undefined}>
                {i === 0 && <TravellingCoat />}
              </i>
            </li>
          ))}
        </ol>
        <div className={s.firstStop}>
          <h2>
            <span>{first.time}</span> {first.name}
          </h2>
          <p>
            One peg each, low enough to reach. Hanging up your own coat is the first job of the day.
          </p>
          <p className={s.fact}>
            Arrive when it suits you, up to 9:15. After that we are in our boots.
          </p>
        </div>
        <div className={s.boots}>
          <BootRow />
        </div>
      </section>

      {SCENES.map((scene, i) => {
        const stop = STOPS[i + 1] ?? first;
        return (
          <section
            key={stop.id}
            id={stop.id}
            className={s.stop}
            data-side={scene.side}
            aria-labelledby={`nd-${stop.id}`}
            style={
              {
                "--light": stop.light,
                "--to": stop.to,
                "--start": `${scene.start ?? 0}%`,
                "--peg": `${scene.peg[0]}%`,
                "--peg-small": `${scene.peg[1]}%`,
                "--focus": scene.focus,
              } as CSSProperties
            }
          >
            <div className={s.words}>
              <h2 id={`nd-${stop.id}`}>
                <span>{stop.time}</span> {stop.name}
              </h2>
              <p>{scene.text}</p>
              <p className={s.fact}>{scene.fact}</p>
            </div>
            <div className={s.picture} aria-hidden="true">
              <svg viewBox="0 0 1440 620" aria-hidden="true">
                {scene.art}
              </svg>
              <div className={s.plaque}>
                <span>Anouk</span>
                <i className={s.knob} data-peg="" />
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
