"use client";

import { ArrowRight } from "lucide-react";
import { useState } from "react";
import s from "./apartment-building.module.css";
import {
  bedroomsOf,
  flats,
  floorNames,
  freeFlats,
  LOAN_RATE,
  LOAN_YEARS,
  monthly,
  pounds,
  sizeOf,
  statusWords,
  sunHours,
} from "./flats";
import { useFlat } from "./home";
import { HourSlider, SunBand } from "./hour-slider";
import { Plan } from "./plan";

const deposits = [10, 15, 25];

/** The house as a small table of floors, widths as on the front. */
function KeyPlan() {
  const { flat, pick } = useFlat();
  return (
    <div className={s.key}>
      {[4, 3, 2, 1].map((floor) => (
        // biome-ignore lint/a11y/useSemanticElements: one floor of picture buttons, not a form
        <div
          key={floor}
          className={s.keyFloor}
          role="group"
          aria-label={`${floorNames[floor]} floor`}
        >
          <p>{floorNames[floor]}</p>
          <div>
            {flats
              .filter((f) => f.floor === floor)
              .map((f) => (
                <button
                  key={f.id}
                  type="button"
                  data-status={f.status}
                  aria-pressed={f.id === flat.id}
                  aria-label={`Flat ${f.id}, ${f.kind.name.toLowerCase()}, ${statusWords[f.status].toLowerCase()}`}
                  style={{ flexGrow: f.kind.width }}
                  onClick={() => pick(f.id)}
                >
                  {f.id}
                </button>
              ))}
          </div>
        </div>
      ))}
      <div className={s.keyFloor} aria-hidden="true">
        <p>Ground</p>
        <div className={s.keyGround}>
          <span>Bakery</span>
          <span>Bicycles</span>
        </div>
      </div>
      <ul className={s.legend}>
        <li data-status="free">Free</li>
        <li data-status="reserved">Reserved</li>
        <li data-status="sold">Sold</li>
      </ul>
    </div>
  );
}

function Costs() {
  const { flat } = useFlat();
  const [deposit, setDeposit] = useState(15);
  const cost = monthly(flat, deposit);
  return (
    <div className={s.costs}>
      <fieldset>
        <legend>A monthly example with a deposit of</legend>
        {deposits.map((d) => (
          <label key={d}>
            <input
              type="radio"
              name="deposit"
              value={d}
              checked={d === deposit}
              onChange={() => setDeposit(d)}
            />
            <span>{d}%</span>
          </label>
        ))}
      </fieldset>
      <dl>
        <div>
          <dt>Mortgage of {pounds(cost.loan)}</dt>
          <dd>{pounds(cost.mortgage)}</dd>
        </div>
        <div>
          <dt>Service charge, estimated</dt>
          <dd>{pounds(cost.service)}</dd>
        </div>
        <div className={s.total}>
          <dt>Together each month</dt>
          <dd>{pounds(cost.total)}</dd>
        </div>
      </dl>
      <p>
        Worked out at {LOAN_RATE}% over {LOAN_YEARS} years. It is an example, not an offer: your
        rate will differ. Council tax and energy are extra. Please speak to a mortgage adviser.
      </p>
    </div>
  );
}

export function Chooser() {
  const { flat, pick } = useFlat();
  const { kind } = flat;
  const free = flat.status === "free";
  const twin = freeFlats.find((f) => f.kind === kind);
  return (
    <section className={s.flats} id="flats" aria-labelledby="flats-title">
      <h2 id="flats-title">Every flat runs from the street to the courtyard</h2>
      <div className={s.tool}>
        <KeyPlan />
        <div className={s.planSide}>
          <Plan flat={flat} />
        </div>
        <div className={s.facts}>
          <div aria-live="polite">
            <h3>Flat {flat.id}</h3>
            <p className={s.price}>{free ? pounds(flat.price) : statusWords[flat.status]}</p>
          </div>
          <dl className={s.size}>
            <div>
              <dt>Floor</dt>
              <dd>{floorNames[flat.floor]}</dd>
            </div>
            <div>
              <dt>Inside</dt>
              <dd>{sizeOf(kind)} m²</dd>
            </div>
            <div>
              <dt>Bedrooms</dt>
              <dd>{bedroomsOf(kind)}</dd>
            </div>
          </dl>
          {free ? (
            <>
              <Costs />
              <a className={s.button} href="#visit">
                Visit flat {flat.id}
                <ArrowRight aria-hidden />
              </a>
            </>
          ) : (
            twin && (
              <div className={s.gone}>
                <p>
                  Flat {flat.id} is {flat.status === "sold" ? "sold" : "reserved for another buyer"}
                  . Flat {twin.id} on the {floorNames[twin.floor].toLowerCase()} floor has the same
                  rooms and is still free.
                </p>
                <button type="button" className={s.button} onClick={() => pick(twin.id)}>
                  Show flat {twin.id}
                  <ArrowRight aria-hidden />
                </button>
              </div>
            )
          )}
        </div>
        <div className={s.sunSide}>
          <HourSlider label="Hour of the day in the flat">
            <SunBand label="Sun in the living room" spans={sunHours(flat, true)} />
            <SunBand label="Sun in the bedrooms" spans={sunHours(flat, false)} />
          </HourSlider>
          <p className={s.small}>
            Calculated for a clear day in mid May, with the balcony above and the houses opposite.
            In winter the sun is lower and the hours are fewer.
          </p>
        </div>
      </div>
    </section>
  );
}
