"use client";

import { type CSSProperties, useState } from "react";
import s from "./barber-queue.module.css";
import { ChairIcon } from "./figures";
import { useQueue } from "./queue-context";
import { BARBERS, CUT_IDS, CUTS, PLACES, TODAY } from "./shop";

const SPAN = 80;

/** The next eighty minutes, chair by chair. The same numbers as the row above, laid end to end. */
export function Sums() {
  const { state, turns, inShop, over } = useQueue();
  const blocks = state.chairs.map((c, chair) => {
    const list = c.person
      ? [
          {
            id: c.person.id,
            name: c.person.you ? "You" : c.person.name,
            from: 0,
            min: c.left,
            kind: c.person.you ? "you" : "now",
          },
        ]
      : [];
    state.waiting.forEach((p, i) => {
      if (turns[i].chair === chair)
        list.push({
          id: p.id,
          name: p.you ? "You" : p.name,
          from: turns[i].wait,
          min: CUTS[p.cut].min,
          kind: p.you ? "you" : "next",
        });
    });
    const open = turns[turns.length - 1];
    if (!inShop && !over && open.chair === chair)
      list.push({ id: "open", name: "You?", from: open.wait, min: CUTS.dry.min, kind: "open" });
    return list;
  });

  return (
    <section className={s.sums} data-live aria-labelledby="sums-title">
      <h2 id="sums-title">Your wait is a sum, not a guess</h2>
      <p>
        Every cut has a fixed length. You get the first chair that comes free, so your wait is
        whatever is still to be cut in that chair before you.
      </p>
      <div className={s.lanes}>
        {blocks.map((list, chair) => (
          <div className={s.lane} key={BARBERS[chair]}>
            <h3>
              Chair {chair + 1}, {BARBERS[chair]}
            </h3>
            <ul>
              {list.map((b) => (
                <li
                  key={b.id}
                  data-kind={b.kind}
                  hidden={b.from >= SPAN}
                  style={
                    {
                      left: `${(b.from / SPAN) * 100}%`,
                      width: `${(Math.min(b.min, Math.max(SPAN - b.from, 0)) / SPAN) * 100}%`,
                    } as CSSProperties
                  }
                >
                  <span>
                    <b>{b.name}</b> {b.min} min
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <p className={s.axis} aria-hidden="true">
          <span>Now</span>
          <span>20 min</span>
          <span>40 min</span>
          <span>60 min</span>
          <span>80 min</span>
        </p>
      </div>
    </section>
  );
}

export function Prices() {
  const { state, inShop, over, openJoin } = useQueue();
  const shut = inShop || over || state.waiting.length >= PLACES;
  return (
    <section className={s.prices} id="prices" aria-labelledby="prices-title">
      <div>
        <h2 id="prices-title">Seven things we do</h2>
        <p>
          The price on the list is the price you pay, by card or cash, when you get up. A neck tidy
          between cuts is free, just ask at the door.
        </p>
      </div>
      <table>
        <thead className={s.hide}>
          <tr>
            <th scope="col">Cut</th>
            <th scope="col">Time</th>
            <th scope="col">Price</th>
            <th scope="col">Join</th>
          </tr>
        </thead>
        <tbody>
          {CUT_IDS.map((id) => (
            <tr key={id}>
              <th scope="row">
                {CUTS[id].name}
                <span>{CUTS[id].note}</span>
              </th>
              <td>{CUTS[id].min} min</td>
              <td className={s.price}>£{CUTS[id].price}</td>
              <td className={s.pick}>
                <button
                  type="button"
                  disabled={shut}
                  onClick={() => openJoin(id)}
                  aria-label={`Join for ${CUTS[id].name.toLowerCase()}`}
                >
                  Join
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

const DAYS = [
  { name: "Monday", open: "", close: "", in: [false, false, false] },
  { name: "Tuesday", open: "9:00", close: "18:00", in: [true, true, false] },
  { name: "Wednesday", open: "9:00", close: "18:00", in: [true, false, true] },
  { name: "Thursday", open: "9:00", close: "20:00", in: [true, true, true] },
  { name: "Friday", open: "9:00", close: "18:00", in: [true, true, true] },
  { name: "Saturday", open: "8:00", close: "17:00", in: [true, true, true] },
  { name: "Sunday", open: "10:00", close: "14:00", in: [false, true, true] },
];

const ABOUT = [
  "Opened the shop in 2009. Quick with scissors, quicker with an answer.",
  "The one to wait for if you want a skin fade.",
  "Beards, hot towels and children who will not sit still.",
];

export function Week() {
  return (
    <section className={s.week} id="week" aria-labelledby="week-title">
      <h2 id="week-title">Six days, three barbers</h2>
      <table>
        <thead>
          <tr>
            <td />
            {DAYS.map((d) => (
              <th
                key={d.name}
                scope="col"
                data-today={d.name === TODAY || undefined}
                aria-current={d.name === TODAY ? "date" : undefined}
              >
                <abbr title={d.name}>{d.name.slice(0, 3)}</abbr>
                {d.open ? (
                  <span>
                    {d.open} <i>to </i>
                    {d.close}
                  </span>
                ) : (
                  <span>Closed</span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {BARBERS.map((name, b) => (
            <tr key={name}>
              <th scope="row">
                {name}
                <span>{ABOUT[b]}</span>
              </th>
              {DAYS.map((d) => (
                <td key={d.name} data-today={d.name === TODAY || undefined}>
                  {d.in[b] ? (
                    <>
                      <ChairIcon />
                      <span className={s.hide}>In</span>
                    </>
                  ) : (
                    <span className={s.hide}>Off</span>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        Today is {TODAY}. The list closes an hour before we do, so nobody on it goes home uncut.
      </p>
    </section>
  );
}

const WAYS = [
  { id: "train", name: "Marlbeck station", how: "4 minutes on foot", d: "M170 104V300H400V284" },
  { id: "bus", name: "Bus 6, Corn Lane stop", how: "1 minute on foot", d: "M508 300H400V284" },
  {
    id: "car",
    name: "Quay Street car park",
    how: "4 minutes on foot",
    d: "M664 446V470H580V300H400V284",
  },
];

export function FindUs() {
  const [way, setWay] = useState(0);
  return (
    <section className={s.find} id="find" aria-labelledby="find-title">
      <div className={s.findText}>
        <h2 id="find-title">The green door on Tolley Street</h2>
        <address>
          14 Tolley Street, Marlbeck
          <br />
          <a href="tel:+441632960147">01632 960 147</a>
        </address>
        <fieldset>
          <legend>Coming from</legend>
          {WAYS.map((w, i) => (
            <label key={w.id}>
              <input type="radio" name="way" checked={way === i} onChange={() => setWay(i)} />
              <span>
                {w.name}
                <span>{w.how}</span>
              </span>
            </label>
          ))}
        </fieldset>
      </div>
      <div
        className={s.map}
        role="img"
        aria-label={`Street plan. ${WAYS[way].name} to the shop, ${WAYS[way].how}.`}
      >
        <div className={s.plan}>
          <svg viewBox="0 0 800 600" aria-hidden="true">
            <path className={s.water} d="M0 548C200 520 420 566 800 530V600H0Z" />
            <path
              className={s.streets}
              d="M170 0V470M580 0V470M0 300H800M0 470H800M380 300V470M170 150H580"
            />
            <path className={s.rail} d="M0 66H800" />
            <path className={s.block} d="M112 46H228V86H112ZM630 390H700V446H630Z" />
            <path className={s.shop} d="M366 226H434V280H366Z" />
            <path className={s.way} key={WAYS[way].id} d={WAYS[way].d} pathLength={1} />
            <circle className={s.dot} cx="400" cy="284" r="9" />
          </svg>
          <span className={s.pin} style={{ left: "50%", top: "33%" }}>
            Number 14
          </span>
          <span style={{ left: "21.2%", top: "3.4%" }}>Station</span>
          <span style={{ left: "83%", top: "62%" }}>Parking</span>
          <span style={{ left: "84%", top: "50%" }}>Tolley Street</span>
          <span style={{ left: "25%", top: "78.4%" }}>Quay Street</span>
          <span style={{ left: "81%", top: "17%" }}>Corn Lane</span>
        </div>
      </div>
    </section>
  );
}
