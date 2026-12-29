"use client";

import s from "./car-dealer-used.module.css";
import { CarView } from "./car-view";
import { CARS, number, ownersText, pounds, title } from "./cars";
import { goTo, NO_FILTER, toNumber, useYard } from "./yard-context";

const FIRST = 6;

export function List() {
  const yard = useYard();
  const { shown, openAll, pair } = yard;
  const rows = openAll ? shown : shown.slice(0, FIRST);
  const more = shown.length - rows.length;

  return (
    <section className={s.list} id="cars" aria-labelledby="cars-title">
      <div className={s.listHead}>
        <h2 id="cars-title">Faults first, price last</h2>
        <p>
          Every red dot is a fault. The monthly figure is fuel for{" "}
          {number(toNumber(yard.typed.miles, 10_000))} miles plus tax, before insurance.
          {shown.length < CARS.length && (
            <>
              {" "}
              Showing {shown.length} of {CARS.length}.{" "}
              <button
                type="button"
                className={s.textButton}
                onClick={() => yard.setFilter(NO_FILTER)}
              >
                Show every car
              </button>
            </>
          )}
        </p>
      </div>

      <ul className={s.rows}>
        {rows.map((car) => {
          const compared = pair.includes(car.id);
          return (
            <li key={car.id} id={`car-${car.id}`}>
              <CarView car={car} dots="numbered" className={s.rowCar} />
              <ol className={s.faults} aria-label={`Faults of the ${title(car)}`}>
                {car.faults.map((f) => (
                  <li key={f.text}>{f.text}</li>
                ))}
              </ol>
              <div className={s.facts}>
                <h3>{title(car)}</h3>
                <p>
                  {number(car.miles)} miles, {car.fuel}, {car.gearbox}, {car.seats} seats
                </p>
                <p>
                  <b>{ownersText(car.owners)}</b>, MOT until {car.mot}
                </p>
              </div>
              <p className={s.price}>
                <b>{pounds(car.price)}</b>
                <span>{pounds(yard.runCost(car))} a month to run</span>
              </p>
              <div className={s.actions}>
                <button
                  type="button"
                  className={s.solid}
                  aria-label={`Drive the ${title(car)}`}
                  onClick={() => {
                    yard.setCarId(car.id);
                    goTo("drive");
                  }}
                >
                  Drive it
                </button>
                <button
                  type="button"
                  className={s.outline}
                  aria-label={compared ? "See the comparison" : `Compare the ${title(car)}`}
                  onClick={() => {
                    if (compared) goTo("compare");
                    else yard.setPair([pair[1], car.id]);
                  }}
                >
                  {compared ? "See both" : "Compare"}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      {shown.length === 0 && (
        <p className={s.none}>No car fits all of that. Try a higher budget or another fuel.</p>
      )}
      {more > 0 && (
        <button type="button" className={s.more} onClick={() => yard.setOpenAll(true)}>
          Show the other {more}
        </button>
      )}
    </section>
  );
}
