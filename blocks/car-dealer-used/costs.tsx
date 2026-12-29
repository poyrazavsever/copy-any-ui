"use client";

import s from "./car-dealer-used.module.css";
import { loanPerMonth, pence, pounds } from "./cars";
import { CarSelect } from "./compare";
import { fuelKey, toNumber, useYard } from "./yard-context";

export function NumberField({
  id,
  label,
  before,
  after,
  value,
  onChange,
  step = 1,
  max,
}: {
  id: string;
  label: string;
  before?: string;
  after?: string;
  value: string;
  onChange: (value: string) => void;
  step?: number;
  max?: number;
}) {
  return (
    <span className={s.field}>
      <label className={s.hidden} htmlFor={id}>
        {label}
      </label>
      <span className={s.box}>
        {before && <span aria-hidden="true">{before}</span>}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={0}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </span>
      {after && <span>{after}</span>}
    </span>
  );
}

export function Costs() {
  const yard = useYard();
  const { car, typed, type } = yard;
  const key = fuelKey(car);
  const electric = car.fuel === "electric";

  const deposit = toNumber(typed.deposit);
  const borrowed = Math.max(0, car.price - deposit);
  const months = Math.round(toNumber(typed.months, 120));
  const loan = loanPerMonth(borrowed, toNumber(typed.apr, 100), months);
  const fuel = yard.fuelCost(car);
  const tax = yard.taxCost(car);
  const insurance = toNumber(typed.insurance, 50_000) / 12;
  const upkeep = toNumber(typed.upkeep, 10_000);
  const running = fuel + tax + insurance + upkeep;

  return (
    <section className={s.costs} id="costs" aria-labelledby="costs-title">
      <div className={s.costsHead}>
        <h2 id="costs-title">What it really costs a month</h2>
        <CarSelect id="cost-car" label="Car" value={car.id} onChange={yard.setCarId} />
      </div>
      <dl className={s.ledger}>
        <div>
          <dt>{electric ? "Charging" : "Fuel"}</dt>
          <dd className={s.typed}>
            <NumberField
              id="cost-miles"
              label="Miles a month"
              after="miles a month at"
              value={typed.miles}
              step={50}
              max={10000}
              onChange={(v) => type("miles", v)}
            />
            <NumberField
              id="cost-fuel"
              label={electric ? "Pounds per kilowatt hour" : "Pounds per litre"}
              before="£"
              after={electric ? "a kWh" : "a litre"}
              value={typed[key]}
              step={0.01}
              max={100}
              onChange={(v) => type(key, v)}
            />
            <span>
              {electric ? `${car.economy} miles per kWh` : `${car.economy} mpg`}, as we measured it
            </span>
          </dd>
          <dd className={s.sum}>{pence(fuel)}</dd>
        </div>
        <div>
          <dt>Tax</dt>
          <dd className={s.typed}>
            <NumberField
              id="cost-tax"
              label="Vehicle tax a year"
              before="£"
              after="a year. Our figure, so check it against the current rate"
              value={yard.taxText(car)}
              step={5}
              max={10000}
              onChange={(v) => yard.typeTax(car.id, v)}
            />
          </dd>
          <dd className={s.sum}>{pence(tax)}</dd>
        </div>
        <div>
          <dt>Insurance</dt>
          <dd className={s.typed}>
            <NumberField
              id="cost-insurance"
              label="Insurance a year"
              before="£"
              after="a year. An example, type your own quote"
              value={typed.insurance}
              step={10}
              max={50000}
              onChange={(v) => type("insurance", v)}
            />
          </dd>
          <dd className={s.sum}>{pence(insurance)}</dd>
        </div>
        <div>
          <dt>Upkeep</dt>
          <dd className={s.typed}>
            <NumberField
              id="cost-upkeep"
              label="Upkeep a month"
              before="£"
              after="put aside a month for tyres, a service and surprises"
              value={typed.upkeep}
              step={5}
              max={10000}
              onChange={(v) => type("upkeep", v)}
            />
          </dd>
          <dd className={s.sum}>{pence(upkeep)}</dd>
        </div>
        <div>
          <dt>Loan</dt>
          <dd className={s.typed}>
            <NumberField
              id="cost-deposit"
              label="Deposit"
              before="£"
              after="down, the rest over"
              value={typed.deposit}
              step={100}
              onChange={(v) => type("deposit", v)}
            />
            <NumberField
              id="cost-months"
              label="Months"
              after="months at"
              value={typed.months}
              step={6}
              max={120}
              onChange={(v) => type("months", v)}
            />
            <NumberField
              id="cost-apr"
              label="APR in per cent"
              after="% APR"
              value={typed.apr}
              step={0.1}
              max={100}
              onChange={(v) => type("apr", v)}
            />
          </dd>
          <dd className={s.sum}>{pence(loan)}</dd>
        </div>
      </dl>
      <div className={s.total}>
        <p className={s.totalNote}>
          {borrowed > 0 && months > 0
            ? `You borrow ${pounds(borrowed)} and pay back ${pounds(loan * months)}, so the loan itself costs ${pounds(loan * months - borrowed)}. Once it is paid off, the car costs ${pounds(running)} a month.`
            : borrowed > 0
              ? "Type how many months the loan should run."
              : "Nothing to borrow. This is what the car costs to keep."}{" "}
          We do not sell loans. This is a sum, not an offer, and your lender's figures are the ones
          that count.
        </p>
        <p className={s.totalSum} aria-live="polite">
          <b>{pounds(running + loan)}</b> a month
        </p>
      </div>
    </section>
  );
}
