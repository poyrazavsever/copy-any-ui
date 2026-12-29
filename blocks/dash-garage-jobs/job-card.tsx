import s from "./dash-garage-jobs.module.css";
import {
  type Car,
  clock,
  hoursOf,
  linesOf,
  MECHANICS,
  type Mechanic,
  NOW,
  pounds,
  price,
  RATE,
  type Slot,
  totalOf,
} from "./jobs";

type Props = {
  car: Car;
  slot?: Slot;
  block?: string;
  lift: string;
  onMechanic: (m: Mechanic) => void;
  onParts: () => void;
  onLift: () => void;
  onLower: (done: boolean) => void;
  onCollect: () => void;
};

export function JobCard(props: Props) {
  const { car, slot, block, lift, onMechanic, onParts, onLift, onLower, onCollect } = props;
  const up = car.place.at === "lift";
  const waiting = (car.partsAt ?? 0) > NOW;
  const late = !!slot && slot.finish > car.promised;
  return (
    <>
      <section className={s.car} aria-labelledby="garage-car">
        <h2 id="garage-car">{car.owner}</h2>
        <p className={s.about}>
          {car.plate}, {car.about}
        </p>
        <dl className={s.facts}>
          <div>
            <dt>Promised</dt>
            <dd>
              {clock(car.promised)}
              {car.was && <s>{clock(car.was)}</s>}
            </dd>
          </div>
          <div>
            <dt>{car.doneAt ? "Done" : "Ready"}</dt>
            <dd data-late={late || undefined}>
              {clock(car.doneAt ?? slot?.finish ?? 0)}
              {late && " late"}
            </dd>
          </div>
          <div>
            <dt>Parts</dt>
            <dd>{car.doneAt ? "Fitted" : waiting ? `Due ${clock(car.partsAt ?? 0)}` : "Here"}</dd>
          </div>
        </dl>

        {!up && !car.doneAt && (
          <fieldset className={s.who}>
            <legend className={s.hidden}>Mechanic</legend>
            {MECHANICS.map((m) => (
              <label key={m}>
                <input
                  type="radio"
                  name="garage-mechanic"
                  checked={car.mechanic === m}
                  onChange={() => onMechanic(m)}
                />
                <span>{m}</span>
              </label>
            ))}
          </fieldset>
        )}

        <div className={s.actions}>
          {car.doneAt ? (
            <button type="button" className={s.action} onClick={onCollect}>
              Hand over the keys
            </button>
          ) : up ? (
            <>
              <button
                type="button"
                className={s.action}
                disabled={car.extra?.answer === "sent"}
                onClick={() => onLower(true)}
              >
                Job done
              </button>
              <button type="button" className={s.plain} onClick={() => onLower(false)}>
                Back to the yard
              </button>
            </>
          ) : waiting ? (
            <button type="button" className={s.action} onClick={onParts}>
              Parts are here
            </button>
          ) : (
            <button type="button" className={s.action} disabled={!!block} onClick={onLift}>
              Put on lift {lift}
            </button>
          )}
          {!up && !car.doneAt && !waiting && block && <p>{block}</p>}
        </div>
      </section>

      <section className={s.card} aria-labelledby="garage-lines">
        <h2 id="garage-lines">Job card</h2>
        <table>
          <thead>
            <tr>
              <th scope="col">Work</th>
              <th scope="col">Hours</th>
              <th scope="col">Parts</th>
              <th scope="col">Price</th>
            </tr>
          </thead>
          <tbody>
            {linesOf(car).map((l) => (
              <tr key={l.what}>
                <th scope="row">{l.what}</th>
                <td>{l.hours.toFixed(1)}</td>
                <td>{pounds(l.parts)}</td>
                <td>{pounds(price(l))}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Total</th>
              <td>{hoursOf(car).toFixed(1)}</td>
              <td>{pounds(linesOf(car).reduce((n, l) => n + l.parts, 0))}</td>
              <td>{pounds(totalOf(car))}</td>
            </tr>
          </tfoot>
        </table>
        <p className={s.small}>
          {car.extra?.answer === "no" && `${car.extra.what} advised, not done. `}
          Labour is {pounds(RATE)} an hour. VAT included.
        </p>
      </section>
    </>
  );
}
