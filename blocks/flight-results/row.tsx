import { Fragment } from "react";
import {
  AIRLINES,
  CITIES,
  clock,
  endOf,
  euros,
  type Flight,
  hours,
  lengthOf,
  share,
  startOf,
} from "./data";
import s from "./flight-results.module.css";
import { type Bags, bagCost } from "./search";

const stopsOf = (f: Flight) =>
  f.legs.length === 1
    ? "direct"
    : f.legs.length === 2
      ? `via ${CITIES[f.legs[0].to].name}`
      : `${f.legs.length - 1} stops`;

/** The flight drawn on the shared clock. */
function Line({ flight }: { flight: Flight }) {
  const from = flight.legs[0].from;
  const to = flight.legs[flight.legs.length - 1].to;
  return (
    <span className={s.track}>
      <span className={s.time} data-end="start" style={{ left: share(startOf(flight)) }}>
        {clock(startOf(flight), from)}
      </span>
      <span className={s.line}>
        {flight.legs.map((leg, i) => {
          const next = flight.legs[i + 1];
          return (
            <Fragment key={leg.start}>
              <i
                data-last={!next || undefined}
                style={{
                  left: share(leg.start),
                  right: `calc(100% - ${share(leg.end)})`,
                }}
              />
              {next && (
                <span
                  className={s.stop}
                  style={{
                    left: share(leg.end),
                    right: `calc(100% - ${share(next.start)})`,
                  }}
                >
                  <b>{leg.to}</b>
                </span>
              )}
            </Fragment>
          );
        })}
      </span>
      <span className={s.time} data-end="end" style={{ left: share(endOf(flight)) }}>
        {clock(endOf(flight), to)}
      </span>
    </span>
  );
}

export function Row({
  flight,
  open,
  picked,
  cheapest,
  bags,
  onOpen,
  onPick,
  onBags,
}: {
  flight: Flight;
  open: boolean;
  picked: boolean;
  cheapest: boolean;
  bags: Bags;
  onOpen: () => void;
  onPick: () => void;
  onBags: (bags: Bags) => void;
}) {
  const airline = AIRLINES[flight.airline];
  const details = `${flight.id}-details`;
  const sum = flight.price + bagCost(flight, bags);

  return (
    <li className={s.row} data-open={open || undefined} data-row={flight.id}>
      <button
        aria-controls={open ? details : undefined}
        aria-expanded={open}
        className={s.flight}
        onClick={onOpen}
        type="button"
      >
        <span className={s.who}>
          <strong>{airline.name}</strong>
          <span>
            {hours(lengthOf(flight))}, {stopsOf(flight)}
          </span>
        </span>
        <Line flight={flight} />
      </button>
      <button
        aria-label={`Take ${airline.name} at ${clock(startOf(flight), flight.legs[0].from)} for ${euros(sum)}`}
        aria-pressed={picked}
        className={s.price}
        data-cheapest={cheapest || undefined}
        onClick={onPick}
        type="button"
      >
        {euros(sum)}
      </button>
      {open && (
        <div className={s.details} id={details}>
          <ol>
            {flight.legs.map((leg, i) => (
              <li key={leg.start}>
                {i > 0 && (
                  <p className={s.wait}>
                    {hours(leg.start - flight.legs[i - 1].end)} in {CITIES[leg.from].name}
                  </p>
                )}
                <p>
                  <strong>{clock(leg.start, leg.from)}</strong> {CITIES[leg.from].name} to{" "}
                  <strong>{clock(leg.end, leg.to)}</strong> {CITIES[leg.to].name}
                  <span>
                    {airline.code} {flight.number + i}, {hours(leg.end - leg.start)}
                  </span>
                </p>
              </li>
            ))}
          </ol>
          <fieldset className={s.bags}>
            <legend>Bags</legend>
            {(
              [
                ["cabin", "Cabin bag, 8 kg", airline.cabin],
                ["hold", "Hold bag, 20 kg", airline.hold],
              ] as const
            ).map(([kind, name, price]) => (
              <label key={kind}>
                <input
                  checked={price === 0 || bags[kind]}
                  disabled={price === 0}
                  onChange={(e) => onBags({ ...bags, [kind]: e.target.checked })}
                  type="checkbox"
                />
                {name}
                <span>{price === 0 ? "included" : euros(price)}</span>
              </label>
            ))}
          </fieldset>
        </div>
      )}
    </li>
  );
}
