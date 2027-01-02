"use client";

import { type FormEvent, type KeyboardEvent, useRef, useState } from "react";
import s from "./bowling-alley.module.css";
import {
  CLOSES,
  clock,
  freeHours,
  HOURS,
  isTaken,
  LANES,
  lanePrice,
  MOST_ON_A_LANE,
  PRICE,
  pounds,
} from "./data";
import { Stepper } from "./stepper";

const lanes = Array.from({ length: LANES }, (_, i) => i + 1);
const names = ["no hours", "one hour", "two hours", "three hours"];

export function Tonight() {
  const [lane, setLane] = useState(7);
  const [hour, setHour] = useState(19);
  const [shownHour, setShownHour] = useState(19);
  const [wanted, setWanted] = useState(2);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(2);
  const [own, setOwn] = useState(0);
  const [focus, setFocus] = useState({ lane: 7, hour: 19 });
  const [booked, setBooked] = useState<string | null>(null);
  const board = useRef<HTMLDivElement>(null);

  const free = freeHours(lane, hour);
  const length = Math.min(wanted, free);
  const people = adults + children;
  const ownShoes = Math.min(own, adults);
  const adultPairs = adults - ownShoes;
  const laneSum = lanePrice(hour, length);
  const adultSum = adultPairs * PRICE.adultShoes;
  const childSum = children * PRICE.childShoes;
  const total = laneSum + adultSum + childSum;
  const isMine = (l: number, h: number) => l === lane && h >= hour && h < hour + length;

  const change = (act: () => void) => {
    setBooked(null);
    act();
  };
  const pick = (l: number, h: number) => {
    setFocus({ lane: l, hour: h });
    if (isTaken(l, h)) return;
    change(() => {
      setLane(l);
      setHour(h);
    });
  };
  const walk = (event: KeyboardEvent) => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[
      event.key
    ];
    if (!step) return;
    event.preventDefault();
    const next = {
      lane: Math.min(LANES, Math.max(1, focus.lane + step[0])),
      hour: Math.min(HOURS[HOURS.length - 1], Math.max(HOURS[0], focus.hour + step[1])),
    };
    const button = board.current?.querySelector<HTMLButtonElement>(
      `[data-cell="${next.lane}-${next.hour}"]`,
    );
    if (!button || button.offsetParent === null) return;
    setFocus(next);
    button.focus();
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get("name")).trim();
    if (!name) return;
    setBooked(
      `Thank you, ${name}. Lane ${lane} is held for you from ${clock(hour)} to ${clock(hour + length)}.`,
    );
  };

  const freeNow = lanes.filter((l) => !isTaken(l, shownHour)).length;

  return (
    <section className={s.tonight} id="tonight" aria-labelledby="tonight-title">
      <div className={s.boardSide}>
        <h2 id="tonight-title">Tonight, lane by lane</h2>
        <p className={s.lead}>
          Friday, open until {clock(CLOSES)}. A lane costs {pounds(PRICE.early)} an hour before{" "}
          {clock(PRICE.evening)} and {pounds(PRICE.late)} after, however many of you share it.
        </p>

        <fieldset className={s.hourPick}>
          <legend>Start at</legend>
          {HOURS.map((h) => (
            <label key={h}>
              <input
                type="radio"
                name="hour"
                checked={shownHour === h}
                onChange={() => {
                  setShownHour(h);
                  const l = isTaken(lane, h) ? lanes.find((one) => !isTaken(one, h)) : lane;
                  if (l) pick(l, h);
                }}
              />
              <span>{clock(h)}</span>
            </label>
          ))}
          <p>{freeNow === 1 ? "One lane is" : `${freeNow} lanes are`} free then.</p>
        </fieldset>

        {/* biome-ignore lint/a11y/useSemanticElements: a board of buttons, not one form field */}
        <div
          ref={board}
          className={s.board}
          role="group"
          aria-label="Lanes by hour. Arrow keys move between them."
          onKeyDown={walk}
        >
          <div className={s.boardHead} aria-hidden="true">
            <span />
            {lanes.map((l) => (
              <span key={l} data-on={l === lane}>
                <svg viewBox="-9 -8 18 14" aria-hidden="true" focusable="false">
                  <path
                    d="M0 4h.01M-2.2 0h.01M2.2 0h.01M-4.4-4h.01M0-4h.01M4.4-4h.01"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    stroke="currentColor"
                  />
                </svg>
                {l}
              </span>
            ))}
          </div>
          {HOURS.map((h) => (
            <div key={h} className={s.boardRow} data-shown={h === shownHour}>
              <span className={s.boardHour}>{clock(h)}</span>
              {lanes.map((l) => {
                const taken = isTaken(l, h);
                const mine = isMine(l, h);
                return (
                  <button
                    key={l}
                    type="button"
                    className={s.cell}
                    data-cell={`${l}-${h}`}
                    data-state={mine ? "mine" : taken ? "taken" : "free"}
                    data-start={mine && h === hour}
                    data-end={mine && h === hour + length - 1}
                    aria-disabled={taken}
                    aria-pressed={taken ? undefined : mine}
                    aria-label={`Lane ${l} at ${clock(h)}, ${mine ? "yours" : taken ? "taken" : "free"}`}
                    tabIndex={focus.lane === l && focus.hour === h ? 0 : -1}
                    onClick={() => {
                      pick(l, h);
                      if (!taken) setShownHour(h);
                    }}
                  >
                    <i>{l}</i>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
        <ul className={s.legend}>
          <li data-state="free">Free</li>
          <li data-state="taken">Taken</li>
          <li data-state="mine">Yours</li>
        </ul>
      </div>

      <form className={s.bill} onSubmit={submit} aria-label="Your lane">
        <h3>
          Lane {lane}, {clock(hour)} to {clock(hour + length)}
        </h3>
        <Stepper
          label="Hours"
          hint={free < 3 ? `Free for ${names[free]} from here` : undefined}
          value={length}
          least={1}
          most={free}
          onChange={(value) => change(() => setWanted(value))}
        />
        <Stepper
          label="Adults"
          value={adults}
          least={1}
          most={MOST_ON_A_LANE - children}
          onChange={(value) => change(() => setAdults(value))}
        />
        <Stepper
          label="Children"
          hint="Under 16"
          value={children}
          least={0}
          most={MOST_ON_A_LANE - adults}
          onChange={(value) => change(() => setChildren(value))}
        />
        <Stepper
          label="Adults with own shoes"
          value={ownShoes}
          least={0}
          most={adults}
          onChange={(value) => change(() => setOwn(value))}
        />
        <p className={s.small}>
          {people === MOST_ON_A_LANE
            ? "Six is a full lane. For more of you, book the one next to it too."
            : "Shoes to hire from child size 8 to adult size 15, half sizes too."}
        </p>
        <dl>
          <div>
            <dt>
              Lane, {length} {length === 1 ? "hour" : "hours"}
            </dt>
            <dd>{pounds(laneSum, true)}</dd>
          </div>
          {adultPairs > 0 ? (
            <div>
              <dt>
                Adult shoes, {adultPairs} × {pounds(PRICE.adultShoes)}
              </dt>
              <dd>{pounds(adultSum, true)}</dd>
            </div>
          ) : null}
          {children > 0 ? (
            <div>
              <dt>
                Child shoes, {children} × {pounds(PRICE.childShoes)}
              </dt>
              <dd>{pounds(childSum, true)}</dd>
            </div>
          ) : null}
          <div className={s.total}>
            <dt>All of you</dt>
            <dd aria-live="polite">{pounds(total, true)}</dd>
          </div>
        </dl>
        {booked ? (
          <p className={s.done} role="status">
            {booked} Pay {pounds(total, true)} at the desk.
          </p>
        ) : (
          <div className={s.nameRow}>
            <label>
              <span>Name for the lane</span>
              <input name="name" required maxLength={40} autoComplete="name" />
            </label>
            <button type="submit" className={s.button}>
              Hold lane {lane}
            </button>
          </div>
        )}
      </form>
    </section>
  );
}
