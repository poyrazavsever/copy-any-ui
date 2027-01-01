import type { CSSProperties } from "react";
import s from "./dash-rent.module.css";
import { flats, houses, money, type Payment, standing } from "./data";
import { Window } from "./window";

type Props = { payments: Payment[]; chosen: string; onPick: (id: string) => void };
const words = { paid: "paid", part: "part paid", late: "not paid" };

export function Houses({ payments, chosen, onPick }: Props) {
  return (
    <div className={s.street}>
      {houses.map((house) => (
        <section
          key={house.id}
          className={s.house}
          data-house={house.id}
          style={{ "--floors": house.floors } as CSSProperties}
          aria-label={house.name}
        >
          <div className={s.roof} aria-hidden="true">
            <i />
            <i />
            <b />
          </div>
          <div className={s.wall}>
            {flats
              .filter((f) => f.house === house.id)
              .sort((a, b) => floorOf(b.number) - floorOf(a.number) || a.number - b.number)
              .map((f) => {
                const now = standing(f, payments);
                return (
                  <button
                    key={f.id}
                    type="button"
                    className={s.flat}
                    aria-pressed={chosen === f.id}
                    aria-label={`Flat ${f.number}, ${f.tenant}, ${words[now.state]}${now.left ? `, ${money(now.left)} open` : ""}`}
                    onClick={() => onPick(f.id)}
                  >
                    <span className={s.pair}>
                      <Window open={now.state !== "late"} />
                      <Window open={now.state === "paid"} from={2} />
                    </span>
                    <span className={s.plate}>
                      <b>{f.number}</b>
                      {now.left > 0 && <span>{money(now.left)} open</span>}
                    </span>
                  </button>
                );
              })}
            <span className={s.door} aria-hidden="true" />
          </div>
          <h2 className={s.name}>{house.name}</h2>
        </section>
      ))}
    </div>
  );
}

const floorOf = (n: number) => Math.ceil(n / 2);

export function List({ payments, chosen, onPick }: Props) {
  return (
    <div className={s.lists}>
      {houses.map((house) => (
        <section key={house.id} aria-label={house.name}>
          <h2>{house.name}</h2>
          <ul>
            {flats
              .filter((f) => f.house === house.id)
              .map((f) => {
                const now = standing(f, payments);
                return (
                  <li key={f.id}>
                    <button
                      type="button"
                      aria-pressed={chosen === f.id}
                      onClick={() => onPick(f.id)}
                    >
                      <b>{f.number}</b>
                      <span>{f.tenant}</span>
                      <em data-state={now.state}>
                        {now.left ? `${money(now.left)} open` : money(f.rent)}
                      </em>
                    </button>
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
    </div>
  );
}
