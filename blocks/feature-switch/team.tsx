import { useState } from "react";
import { caller, people } from "./data";
import s from "./feature-switch.module.css";

export function Team({
  busy,
  holder,
  onPass,
}: {
  busy: string[];
  holder: number;
  onPass: (i: number) => void;
}) {
  /** The busy person somebody tried to pass the call to. */
  const [refused, setRefused] = useState<number | null>(null);

  function pass(i: number) {
    const away = busy.includes(people[i].id);
    setRefused(away ? i : null);
    if (!away) onPass(i);
  }

  const say =
    refused !== null && busy.includes(people[refused].id)
      ? `${people[refused].first} cannot talk now. Choose someone who is free.`
      : holder < 0
        ? `${caller.first} is waiting. Choose someone who is free.`
        : `${people[holder].first} has ${caller.first} on the line.`;

  return (
    <>
      <p aria-live="polite" className={s.say}>
        {say}
      </p>
      <div className={s.middle}>
        <ul className={s.list}>
          <li
            aria-hidden="true"
            className={s.held}
            data-none={holder < 0 || undefined}
            style={{ transform: `translateY(${Math.max(0, holder) * 100}%)` }}
          />
          {people.map((p, i) => {
            const away = busy.includes(p.id);
            const talks = i === holder;
            return (
              <li key={p.id}>
                <button
                  aria-current={talks || undefined}
                  className={s.mate}
                  data-away={away || undefined}
                  onClick={() => pass(i)}
                  type="button"
                >
                  <span className={s.face}>{p.initials}</span>
                  <b>{p.name}</b>
                  <small>{talks ? `With ${caller.first}` : away ? p.awayLong : "Free"}</small>
                  <span className={s.rowDock} data-dock={talks ? "" : undefined} />
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <div className={s.foot}>
        {holder < 0 && <span className={s.rowDock} data-dock="" />}
        <p>Press a name to pass the call on.</p>
      </div>
    </>
  );
}
