"use client";

import { type CSSProperties, useState } from "react";
import { AddButton, Stepper, useBag } from "./bag";
import { hirePence, money, PAINTS, TINS, TOOLS, tinsFor } from "./data";
import s from "./hardware-store.module.css";

export function Paint() {
  const { add } = useBag();
  const [paint, setPaint] = useState(PAINTS[0]);
  const [area, setArea] = useState(30);
  const [coats, setCoats] = useState(2);
  const { counts, pence, litres, need } = tinsFor(area, coats);
  const tins = TINS.map((t, i) => ({ ...t, count: counts[i] })).filter((t) => t.count);

  return (
    <section
      className={s.paint}
      id="paint"
      aria-labelledby="paint-title"
      data-dark={paint.dark || undefined}
      style={{ "--paint": paint.hex } as CSSProperties}
    >
      <div className={s.paintWall}>
        <h2 id="paint-title">Paint, mixed while you&nbsp;wait</h2>
        <p className={s.paintName} aria-live="polite">
          {paint.name}
        </p>
        <fieldset className={s.chips}>
          <legend className={s.hidden}>Colour</legend>
          {PAINTS.map((p) => (
            <label key={p.name} style={{ "--chip": p.hex } as CSSProperties}>
              <input
                type="radio"
                name="paint"
                checked={p.name === paint.name}
                onChange={() => setPaint(p)}
              />
              <span className={s.hidden}>{p.name}</span>
            </label>
          ))}
        </fieldset>
      </div>

      <div className={s.paintSum}>
        <label className={s.area}>
          <span>
            Wall to cover <output>{area} m²</output>
          </span>
          <input
            type="range"
            min={5}
            max={60}
            value={area}
            aria-valuetext={`${area} square metres`}
            onChange={(e) => setArea(Number(e.target.value))}
            style={{ "--fill": `${((area - 5) / 55) * 100}%` } as CSSProperties}
          />
        </label>
        <div className={s.coats}>
          <span>Coats</span>
          <Stepper value={coats} onChange={setCoats} min={1} max={3} label="Coats" />
        </div>
        <p className={s.tins} aria-live="polite">
          <b>{tins.map((t) => `${t.count} x ${t.litres} litre`).join(" + ")}</b>
          <span>
            You need about {need.toFixed(1)} litres at 12 m² a litre. This is {litres}.
          </span>
        </p>
        <AddButton
          onAdd={() =>
            add(
              tins.map((t) => ({
                line: {
                  id: `${paint.name} ${t.litres}`,
                  name: `${paint.name}, matt`,
                  detail: `${t.litres} litre tin`,
                  pence: t.pence,
                },
                count: t.count,
              })),
            )
          }
        >
          Mix it, {money(pence)}
        </AddButton>
      </div>
    </section>
  );
}

export function Hire() {
  const { put } = useBag();
  const [days, setDays] = useState(1);
  return (
    <section className={s.hire} id="hire" aria-labelledby="hire-title">
      <div className={s.hireTop}>
        <h2 id="hire-title">Borrow the big ones</h2>
        <div className={s.days}>
          <span>{days === 1 ? "Day" : "Days"}</span>
          <Stepper value={days} onChange={setDays} max={7} label="Days of hire" />
        </div>
        <p>You never pay for more than four days in a week. The deposit goes back on your card.</p>
      </div>
      <table>
        <thead>
          <tr>
            <th scope="col">Tool</th>
            <th scope="col">A day</th>
            <th scope="col">Deposit</th>
            <th scope="col">{days === 1 ? "1 day" : `${days} days`}</th>
            <th scope="col">
              <span className={s.hidden}>Reserve</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {TOOLS.map((t) => {
            const pence = hirePence(t.day, days);
            return (
              <tr key={t.name}>
                <th scope="row">
                  {t.name}
                  <span>{t.note}</span>
                </th>
                <td data-label="A day">{money(t.day)}</td>
                <td data-label="Deposit">{money(t.deposit)}</td>
                <td data-label={days === 1 ? "1 day" : `${days} days`}>
                  <b>{money(pence)}</b>
                </td>
                <td>
                  <AddButton
                    done="Reserved"
                    onAdd={() =>
                      put({
                        id: t.name,
                        name: t.name,
                        detail: `Hire, ${days === 1 ? "1 day" : `${days} days`}`,
                        pence,
                        deposit: t.deposit,
                      })
                    }
                  >
                    Reserve<span className={s.hidden}> {t.name}</span>
                  </AddButton>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}

export function Trade() {
  const [sent, setSent] = useState("");
  return (
    <section className={s.trade} id="trade" aria-labelledby="trade-title">
      <div>
        <h2 id="trade-title">On the trade? Put&nbsp;it on the&nbsp;book.</h2>
        <ul>
          <li>
            <b>10%</b> off the drawers, paint and keys
          </li>
          <li>
            <b>30</b> days to pay, one bill a month
          </li>
          <li>
            <b>7:00</b> on weekdays, your order packed and waiting
          </li>
        </ul>
      </div>
      {sent ? (
        <div className={s.tradeDone} role="status">
          <p>Thank you, {sent}.</p>
          <p>We ring back within two working days. Until then the counter price applies.</p>
          <button type="button" className={s.textButton} onClick={() => setSent("")}>
            Send another
          </button>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSent(String(new FormData(e.currentTarget).get("firm") ?? "").trim() || "all set");
          }}
        >
          <label>
            Name of the business
            <input name="firm" required maxLength={60} autoComplete="organization" />
          </label>
          <label>
            What you do
            <select name="trade" defaultValue="Joiner">
              {["Joiner", "Electrician", "Plumber", "Decorator", "Landlord", "Something else"].map(
                (t) => (
                  <option key={t}>{t}</option>
                ),
              )}
            </select>
          </label>
          <label>
            Phone
            <input name="phone" type="tel" required autoComplete="tel" />
          </label>
          <button type="submit" className={s.button}>
            Ask for an account
          </button>
          <p>Accounts depend on a short credit check. We ask you before we run it.</p>
        </form>
      )}
    </section>
  );
}
