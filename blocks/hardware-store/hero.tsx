"use client";

import { Phone, RotateCw } from "lucide-react";
import { type CSSProperties, useCallback, useEffect, useRef, useState } from "react";
import { AddButton, useBag } from "./bag";
import { Cut } from "./cut";
import {
  type Advice,
  advise,
  money,
  PHONE,
  plugName,
  screwName,
  TEL,
  THINGS,
  type ThingId,
  WALLS,
  type WallId,
} from "./data";
import s from "./hardware-store.module.css";

const DRIVE = 1700;
const BACK = 380;
const END = 1.25;
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

const keyOf = (a: Advice) =>
  [a.ok, a.fixing.wall, a.fixing.thing, a.fixing.hole, a.fixing.length].join(" ");

/** Backs the old screw out, swaps the wall, then turns the new screw in. A change half-way simply takes over. */
function useScrew(advice: Advice) {
  const [shown, setShown] = useState({ advice, turn: advice.ok ? END : 0 });
  const now = useRef(shown);
  const frame = useRef(0);

  const play = useCallback((next: Advice) => {
    cancelAnimationFrame(frame.current);
    const show = (a: Advice, turn: number) => {
      now.current = { advice: a, turn };
      setShown(now.current);
    };
    const end = next.ok ? END : 0;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      show(next, end);
      return;
    }
    const from = Math.min(1, now.current.turn);
    const old = now.current.advice;
    const back = BACK * from;
    let start = 0;
    const tick = (time: number) => {
      start ||= time;
      const past = time - start;
      if (past < back) {
        show(old, from * (1 - ease(past / back)));
      } else {
        const t = Math.min(1, (past - back) / DRIVE);
        show(next, end * ease(t));
        if (t === 1 || !next.ok) return;
      }
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }, []);

  const key = keyOf(advice);
  const latest = useRef(advice);
  latest.current = advice;
  const first = useRef(true);
  // biome-ignore lint/correctness/useExhaustiveDependencies: the key stands for the advice
  useEffect(() => {
    // The page opens on the finished picture and drives the screw once.
    const wait = first.current ? 900 : 0;
    const timer = setTimeout(() => {
      first.current = false;
      play(latest.current);
    }, wait);
    return () => clearTimeout(timer);
  }, [key, play]);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  return { shown, again: () => play(latest.current) };
}

function Choice<T extends string>({
  legend,
  name,
  options,
  value,
  onChange,
  className,
}: {
  legend: string;
  name: string;
  options: { id: T; name: string }[];
  value: T;
  onChange: (id: T) => void;
  className: string;
}) {
  return (
    <fieldset className={`${s.choice} ${className}`}>
      <legend>{legend}</legend>
      <div>
        {options.map((o) => (
          <label key={o.id}>
            <input
              type="radio"
              name={name}
              checked={value === o.id}
              onChange={() => onChange(o.id)}
            />
            <span>{o.name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Hero() {
  const { add } = useBag();
  const [thing, setThing] = useState<ThingId>("shelf");
  const [wall, setWall] = useState<WallId>("brick");
  const [kg, setKg] = useState(12);
  const advice = advise(wall, thing, kg);
  const { shown, again } = useScrew(advice);
  const fix = advice.fixing;
  const thingName = (THINGS.find((t) => t.id === thing)?.name ?? "").toLowerCase();
  const wallName = (WALLS.find((w) => w.id === wall)?.name ?? "").toLowerCase();
  const drawn = shown.advice;

  const label = drawn.ok
    ? `Cut through the wall, to scale: a ${screwName(drawn.fixing)} screw, ${
        drawn.fixing.kind === "none"
          ? "straight into the wood"
          : `${plugName(drawn.fixing).toLowerCase()} spread behind it`
      }.`
    : "Cut through the wall, to scale: the screw is still out, because we would not trust it here.";

  return (
    <section className={s.hero} aria-labelledby="hero-title">
      <div className={s.ask}>
        <h1 id="hero-title">What are you hanging?</h1>
        <div className={s.controls}>
          <Choice
            legend="It is a"
            name="thing"
            options={THINGS}
            value={thing}
            onChange={setThing}
            className={s.things}
          />
          <label className={s.weight}>
            <span>
              It weighs <output>{kg} kg</output>
            </span>
            <input
              type="range"
              min={1}
              max={40}
              value={kg}
              aria-valuetext={`${kg} kilograms`}
              onChange={(e) => setKg(Number(e.target.value))}
              style={{ "--fill": `${((kg - 1) / 39) * 100}%` } as CSSProperties}
            />
          </label>
          <Choice
            legend="The wall is"
            name="wall"
            options={WALLS}
            value={wall}
            onChange={setWall}
            className={s.walls}
          />
        </div>
      </div>

      <div className={s.cut}>
        <Cut fixing={drawn.fixing} turn={shown.turn} label={label} />
        <div className={s.cutBar}>
          <p className={s.scale}>
            <span aria-hidden="true" />
            20 mm
          </p>
          {drawn.ok ? (
            <button type="button" onClick={again}>
              <RotateCw size={18} aria-hidden="true" />
              Turn it again
            </button>
          ) : null}
        </div>
      </div>

      <div className={s.answer}>
        {advice.ok ? (
          <>
            <dl aria-live="polite">
              <div>
                <dt>How many</dt>
                <dd>{advice.count}</dd>
              </div>
              <div>
                <dt>Plug</dt>
                <dd>{plugName(fix)}</dd>
              </div>
              <div>
                <dt>Screw</dt>
                <dd>{screwName(fix)}</dd>
              </div>
              <div>
                <dt>Drill bit</dt>
                <dd>
                  {fix.hole} mm{" "}
                  <small>
                    {advice.bit}
                    {wall === "board" ? "" : `, ${fix.depth} mm deep`}
                  </small>
                </dd>
              </div>
            </dl>
            <AddButton
              className={s.wide}
              onAdd={() => {
                const lines = [];
                if (fix.kind !== "none") {
                  lines.push({
                    line: {
                      id: plugName(fix),
                      name:
                        fix.kind === "anchor"
                          ? "Metal anchor"
                          : plugName(fix).split(" ", 2).join(" "),
                      detail:
                        fix.kind === "anchor"
                          ? "M5 x 52, with its screw"
                          : `${fix.hole} x ${fix.plug}`,
                      pence: fix.plugPence,
                    },
                    count: advice.count,
                  });
                }
                if (fix.kind !== "anchor") {
                  lines.push({
                    line: {
                      id: `Wood screw ${screwName(fix)}`,
                      name: "Wood screw",
                      detail: screwName(fix),
                      pence: fix.screwPence,
                    },
                    count: advice.count,
                  });
                }
                add(lines);
              }}
            >
              Bag the lot, {money(advice.pence)}
            </AddButton>
            <p>
              For this we stop at {advice.limit} kg, and only in a sound wall. Check for pipes and
              cables before you drill. Not sure? <a href={TEL}>Ask us</a>, it is free.
            </p>
          </>
        ) : (
          <div role="status" className={s.stop}>
            <p className={s.stopTitle}>Ask us first</p>
            <p>
              {advice.limit
                ? `With a ${thingName} on ${wallName} we stop at ${advice.limit} kg. Past that it needs more than a plug.`
                : "A full cupboard is too much for plasterboard alone. It has to reach the timber or the wall behind."}{" "}
              Bring a photo of the wall and we will work it out with you.
            </p>
            <a className={s.button} href={TEL}>
              <Phone size={20} aria-hidden="true" />
              {PHONE}
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
