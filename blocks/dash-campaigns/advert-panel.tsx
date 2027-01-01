import { Minus, Plus } from "lucide-react";
import type { CSSProperties } from "react";
import { Creative } from "./creative";
import s from "./dash-campaigns.module.css";
import { adverts, byDay, count, each, euro, type Month, type Row, results, STEP } from "./data";

export function AdvertPanel({
  row,
  month,
  open,
  left,
  onGive,
  onPause,
}: {
  row: Row;
  month: Month;
  open: boolean;
  left: number;
  onGive: (amount: number) => void;
  onPause: (paused: boolean) => void;
}) {
  const advert = adverts.find((a) => a.id === row.id) ?? adverts[0];
  const days = byDay(advert, row.ordered, month.days);
  const top = Math.max(...days, 1);
  const best = days.filter((n) => n === top).length === 1 ? days.indexOf(top) + 1 : 0;
  const more = results(advert, row.spent + 100).ordered - row.ordered;

  return (
    <section className={s.panel} aria-label={row.name}>
      <div className={s.creative}>
        <Creative id={row.id} />
      </div>
      <div className={s.about}>
        <h2>{row.name}</h2>
        <p>{advert.about}</p>
      </div>
      <div className={s.money}>
        <p className={s.sum}>
          <b>{euro(row.spent)}</b>
          <span>{row.ordered ? `${each(row.spent, row.ordered)} an order` : "no orders"}</span>
        </p>
        {open ? (
          <>
            <div className={s.slide}>
              <button
                type="button"
                aria-label={`${euro(STEP)} less`}
                disabled={row.spent === 0}
                onClick={() => onGive(row.spent - STEP)}
              >
                <Minus size={18} aria-hidden="true" />
              </button>
              <input
                type="range"
                min={0}
                max={month.budget}
                step={STEP}
                value={row.spent}
                aria-label={`Budget for ${row.name}`}
                aria-valuetext={`${euro(row.spent)}, ${euro(left)} left`}
                style={
                  {
                    "--at": row.spent / month.budget,
                    "--most": (row.spent + left) / month.budget,
                  } as CSSProperties
                }
                onChange={(e) => onGive(Number(e.target.value))}
              />
              <button
                type="button"
                aria-label={`${euro(STEP)} more`}
                disabled={left < STEP}
                onClick={() => onGive(row.spent + STEP)}
              >
                <Plus size={18} aria-hidden="true" />
              </button>
            </div>
            <p className={s.hint} role="status">
              {left === 0
                ? "Nothing left. Take it from another advert first."
                : `${euro(left)} left. €100 more here brings about ${more} ${more === 1 ? "order" : "orders"}.`}
            </p>
            <label className={s.switch}>
              <input
                type="checkbox"
                role="switch"
                aria-checked={!row.paused}
                checked={!row.paused}
                onChange={(e) => onPause(!e.target.checked)}
              />
              <i aria-hidden="true" />
              {row.paused ? "Paused, its money is free" : "Running"}
            </label>
          </>
        ) : (
          <p className={s.hint}>April is closed. Go to May to move money.</p>
        )}
      </div>
      <div className={s.month}>
        <h3>
          {row.ordered} {row.ordered === 1 ? "order" : "orders"} in {month.name}
        </h3>
        <p>
          {row.ordered
            ? `${count(row.seen)} seen, ${count(row.clicked)} clicked.${best ? ` Best day: ${best} ${month.name}.` : ""}`
            : "Nothing to count without money."}
        </p>
        <div className={s.days} aria-hidden="true">
          {days.map((n, i) => (
            <i
              // biome-ignore lint/suspicious/noArrayIndexKey: the index is the day of the month
              key={i}
              style={{ transform: `scaleY(${n / top})` }}
            />
          ))}
        </div>
        <div className={s.dates} aria-hidden="true">
          <span>1</span>
          <span>10</span>
          <span>20</span>
          <span>{month.days}</span>
        </div>
      </div>
    </section>
  );
}
