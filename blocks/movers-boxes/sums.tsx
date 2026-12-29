"use client";

import { type End, floorName, hours, metres, PRICE, pounds } from "./load";
import s from "./movers-boxes.module.css";
import { useMove } from "./store";

const FLOORS = [5, 4, 3, 2, 1, 0];

function House({
  title,
  name,
  end,
  onChange,
}: {
  title: string;
  name: string;
  end: End;
  onChange: (end: End) => void;
}) {
  return (
    <fieldset className={s.house}>
      <legend>{title}</legend>
      <div className={s.facade} data-lift={end.lift || undefined}>
        {FLOORS.map((floor) => (
          <label key={floor} className={s.floor}>
            <input
              type="radio"
              name={name}
              checked={end.floor === floor}
              onChange={() => onChange({ ...end, floor })}
            />
            <span>{floorName(floor)}</span>
            <i aria-hidden="true" />
            <i aria-hidden="true" />
          </label>
        ))}
        <span className={s.shaft} aria-hidden="true">
          <span style={{ transform: `translateY(${-end.floor * 100}%)` }} />
        </span>
      </div>
      <label className={s.check}>
        <input
          type="checkbox"
          checked={end.lift}
          onChange={(e) => onChange({ ...end, lift: e.target.checked })}
        />
        There is a lift
      </label>
    </fieldset>
  );
}

function stairs({ floor, lift }: End) {
  if (floor === 0) return "ground floor, no extra";
  if (lift) return `${floorName(floor)} floor by lift, flat price`;
  return `${floor} ${floor === 1 ? "floor" : "floors"} of stairs × ${pounds(PRICE.stairs)}`;
}

export function Sums() {
  const move = useMove();
  const { load, quote, wePack, from, to } = move;
  const { cost } = quote;
  const { van } = load;
  const stored = move.weeks * quote.storageWeek;

  return (
    <section className={s.sums} id="sums" aria-labelledby="sums-title">
      <div className={s.houses}>
        <h2 id="sums-title">Which floor, and is there a lift?</h2>
        <p>
          Stairs cost {pounds(PRICE.stairs)} a floor. A lift costs {pounds(PRICE.lift)}, whichever
          floor it stops at. Ground floors are free.
        </p>
        <div className={s.street}>
          <House title="Out of" name="floor-from" end={from} onChange={move.setFrom} />
          <House title="Into" name="floor-to" end={to} onChange={move.setTo} />
        </div>
      </div>

      <div className={s.ledger}>
        <h3>The sums</h3>
        <p>
          {van.name} and {van.crew} people, {pounds(van.rate)} an hour.
        </p>
        <table>
          <tbody>
            <tr>
              <th scope="row">
                Packing
                <small>
                  {wePack
                    ? `${load.boxes} boxes × ${PRICE.packing} min, shared by ${van.crew}`
                    : "you pack, we carry"}
                </small>
              </th>
              <td>{hours(quote.pack)}</td>
              <td>{pounds(cost.pack)}</td>
            </tr>
            <tr>
              <th scope="row">
                Loading and unloading
                <small>
                  {metres(load.volume)} m³ × {PRICE.handling} min, shared by {van.crew}
                </small>
              </th>
              <td>{hours(quote.load + quote.unload)}</td>
              <td>{pounds(cost.handling)}</td>
            </tr>
            <tr>
              <th scope="row">
                Driving
                <small>up to 15 miles between the two doors</small>
              </th>
              <td>{hours(quote.drive)}</td>
              <td>{pounds(cost.drive)}</td>
            </tr>
            <tr>
              <th scope="row">
                Out of
                <small>{stairs(from)}</small>
              </th>
              <td colSpan={2}>{pounds(cost.from)}</td>
            </tr>
            <tr>
              <th scope="row">
                Into
                <small>{stairs(to)}</small>
              </th>
              <td colSpan={2}>{pounds(cost.to)}</td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">If all goes to plan</th>
              <td colSpan={2}>{pounds(quote.low)}</td>
            </tr>
            <tr>
              <th scope="row">
                If the day drags
                <small>a fifth more time, {pounds(cost.drag)}</small>
              </th>
              <td colSpan={2}>{pounds(quote.high)}</td>
            </tr>
          </tfoot>
        </table>
        <label className={s.check}>
          <input
            type="checkbox"
            checked={wePack}
            onChange={(e) => move.setWePack(e.target.checked)}
          />
          Pack it for me. Boxes, paper and tape are included.
        </label>
        <p className={s.fine}>
          Times are rounded up to five minutes. VAT is included.
          {stored > 0 &&
            ` Storage is extra: ${pounds(stored)} for ${move.weeks} ${move.weeks === 1 ? "week" : "weeks"}.`}
        </p>
      </div>
    </section>
  );
}
