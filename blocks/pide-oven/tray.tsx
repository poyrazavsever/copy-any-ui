"use client";

import { useState } from "react";
import { useBasket } from "./basket";
import s from "./pide-oven.module.css";
import {
  type Filling,
  KICK_OFFS,
  type KickOff,
  pounds,
  TRAY_BOAT,
  TRAY_PIECES,
  trayBoats,
  trayTimes,
} from "./shop";

const MIX: Filling[] = ["kiymali", "kasarli", "sucuklu", "karisik", "ispanakli"];
const GREEN: Filling[] = ["kasarli", "ispanakli", "yumurtali"];
const CUTS = Array.from({ length: TRAY_PIECES - 1 }, (_, i) => 24 + ((i + 1) * 592) / TRAY_PIECES);

export function FootballTray() {
  const { tray, setTray } = useBasket();
  const [people, setPeople] = useState(6);
  const [meat, setMeat] = useState(true);
  const [kick, setKick] = useState<KickOff>("20:00");

  const boats = trayBoats(people);
  const pieces = boats * TRAY_PIECES;
  const spare = pieces - people * 6;
  const times = trayTimes({ people, meat, kick });
  const mix = meat ? MIX : GREEN;
  const width = 76 + boats * 142;
  const same = tray?.people === people && tray.meat === meat && tray.kick === kick;

  return (
    <section className={s.football} id="tray" aria-labelledby="tray-title">
      <div className={s.trayText}>
        <h2 id="tray-title">Football night, one tray</h2>
        <p>
          Six pieces each, a big shepherd’s salad and a bottle of ayran for the table.{" "}
          {pounds(TRAY_BOAT)} a boat, all in.
        </p>
      </div>

      <div className={s.trayStage}>
        <svg
          viewBox={`0 0 ${width} 736`}
          role="img"
          aria-label={`A tray with ${boats} boats, ${pieces} pieces`}
        >
          <rect y="12" width={width} height="724" rx="44" fill="#0b3a42" opacity=".22" />
          <rect width={width} height="724" rx="44" fill="#00656f" />
          <rect x="14" y="14" width={width - 28} height="696" rx="32" fill="#007f8b" />
          {Array.from({ length: boats }, (_, i) => `boat-${i}`).map((key, i) => (
            <g key={key} className={s.trayBoat}>
              <g transform={`translate(${44 + i * 142} 682) rotate(-90)`}>
                <use href="#po-shade" x="-8" y="6" width="640" height="130" opacity=".3" />
                <use href="#po-baked" width="640" height="130" />
                <use href={`#po-${mix[i % mix.length]}`} width="640" height="130" />
                {CUTS.map((x) => (
                  <path key={x} d={`M${x + 6} 0L${x - 6} 132`} stroke="#007f8b" strokeWidth="6" />
                ))}
              </g>
            </g>
          ))}
        </svg>
      </div>

      <div className={s.trayForm}>
        <fieldset className={s.people}>
          <legend>How many of you?</legend>
          <div>
            <button
              type="button"
              aria-label="One person less"
              disabled={people <= 4}
              onClick={() => setPeople(people - 1)}
            >
              <span aria-hidden="true">−</span>
            </button>
            <output>{people}</output>
            <button
              type="button"
              aria-label="One person more"
              disabled={people >= 10}
              onClick={() => setPeople(people + 1)}
            >
              <span aria-hidden="true">+</span>
            </button>
          </div>
        </fieldset>
        <fieldset className={s.kick}>
          <legend>Kick-off</legend>
          <div>
            {KICK_OFFS.map((k) => (
              <label key={k}>
                <input type="radio" name="kick" checked={k === kick} onChange={() => setKick(k)} />
                <span>{k}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className={s.check}>
          <input type="checkbox" checked={!meat} onChange={(e) => setMeat(!e.target.checked)} />
          No meat on the tray
        </label>
        <dl className={s.times}>
          <div>
            <dt>Into the fire</dt>
            <dd>{times.fire}</dd>
          </div>
          <div>
            <dt>You pick up</dt>
            <dd>{times.pickup}</dd>
          </div>
          <div>
            <dt>Kick-off</dt>
            <dd>{times.kick}</dd>
          </div>
        </dl>
        <div className={s.traySum}>
          <p>
            <b className={s.price}>{pounds(boats * TRAY_BOAT)}</b>
            {boats} boats, {pieces} pieces{spare ? `, ${spare} to argue over` : ""}
          </p>
          <button
            type="button"
            className={s.button}
            disabled={same}
            onClick={() => setTray({ people, meat, kick })}
          >
            {same ? "In your order" : tray ? "Change my tray" : "Add the tray"}
          </button>
        </div>
      </div>
    </section>
  );
}
