import s from "./dash-campaigns.module.css";
import { each, euro, type Row, type totalOf } from "./data";
import { useGlide } from "./use-glide";

/* The picture is 100 by 100 and stretched to its place, so every length below is a percentage. */
const BAR = 82;
const ROOM = 15;
const GAP = 1.6;
/** Euros per order at which a band is as wide at its end as at its start. */
const EVEN = 20;

type Place = { from: number; money: number; to: number; orders: number };

/** Where each band starts on the bar and where it ends among the orders. */
const places = (rows: Row[], budget: number): Place[] => {
  const perEuro = BAR / budget;
  let perOrder = perEuro * EVEN;
  const spare = 100 - GAP * (rows.length - 1);
  const tall = () => rows.map((r) => Math.max(ROOM, r.ordered * perOrder));
  const sum = () => tall().reduce((a, b) => a + b, 0);
  while (sum() > spare) perOrder *= 0.96;
  let from = (100 - BAR) / 2;
  let to = (spare - sum()) / 2;
  return rows.map((r, i) => {
    const money = r.spent * perEuro;
    const orders = r.ordered * perOrder;
    const room = tall()[i];
    const place = { from, money, to: to + (room - orders) / 2, orders };
    from += money;
    to += room + GAP;
    return place;
  });
};

const band = (p: Place, x0: number, x1: number) => {
  const mid = (x0 + x1) / 2;
  const [a, b] = [p.from + 0.25, p.from + Math.max(0.25, p.money - 0.25)];
  const [c, d] = [p.to, p.to + Math.max(0, p.orders)];
  return `M${x0} ${a}C${mid} ${a} ${mid} ${c} ${x1} ${c}V${d}C${mid} ${d} ${mid} ${b} ${x0} ${b}Z`;
};

export function Flow({
  rows,
  total,
  budget,
  left,
  chosen,
  onChoose,
}: {
  rows: Row[];
  total: ReturnType<typeof totalOf>;
  budget: number;
  left: number;
  chosen: string;
  onChoose: (id: string) => void;
}) {
  const goal = places(rows, budget);
  const flat = useGlide(goal.flatMap((p) => [p.from, p.money, p.to, p.orders]));
  const now = goal.map((_, i) => {
    const [from, money, to, orders] = flat.slice(i * 4, i * 4 + 4);
    return { from, money: Math.max(0, money), to, orders: Math.max(0, orders) };
  });
  const last = now[now.length - 1];
  const end = last.from + last.money;
  const bottom = (100 + BAR) / 2;

  return (
    <section className={s.flow} aria-label="From the budget to the orders">
      <p className={s.budget}>
        <b>{euro(budget)}</b> to spend
      </p>
      <p className={s.orders}>
        <b>{total.ordered}</b> orders, {each(total.spent, total.ordered)} each
      </p>
      <div className={s.picture}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <rect
            className={s.rest}
            x="0"
            width="5"
            y={Math.min(end, bottom) + 0.25}
            height={Math.max(0, bottom - end - 0.25)}
          />
          {rows.map((r, i) => (
            // biome-ignore lint/a11y/noStaticElementInteractions: the same choice is a button beside each band
            <g
              key={r.id}
              className={s.band}
              data-chosen={r.id === chosen}
              onClick={() => onChoose(r.id)}
            >
              {now[i].money > 0.3 && <path d={band(now[i], 5, 100)} />}
              <rect
                x="0"
                width="5"
                y={now[i].from + 0.25}
                height={Math.max(0, now[i].money - 0.5)}
              />
            </g>
          ))}
        </svg>
        {rows.map(
          (r, i) =>
            now[i].money > 7 && (
              <span
                key={r.id}
                className={s.amount}
                data-chosen={r.id === chosen}
                style={{ top: `${now[i].from + now[i].money / 2}%` }}
              >
                {euro(r.spent)}
              </span>
            ),
        )}
        {left > 0 && (
          <span className={s.left} style={{ top: `${bottom}%` }}>
            {euro(left)} left
          </span>
        )}
      </div>
      <ul className={s.ends}>
        {rows.map((r, i) => (
          <li key={r.id} style={{ top: `${now[i].to + now[i].orders / 2}%` }}>
            <button
              type="button"
              aria-pressed={r.id === chosen}
              data-paused={r.paused}
              onClick={() => onChoose(r.id)}
            >
              <b>{r.name}</b>
              <span>{r.paused ? "paused" : `${r.ordered} orders`}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
