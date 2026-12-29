"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { Add, useBasket } from "./basket";
import s from "./pide-oven.module.css";
import { BRANCHES, minutesFor, PIDES, pounds, TRAY_BOAT, trayBoats } from "./shop";

type Done = { name: string; when: string; branch: string; total: number };

export function Pickup() {
  const { lines, tray, setTray, branch, setBranch, change, clear, count, total, time, pickup } =
    useBasket();
  const [done, setDone] = useState<Done | null>(null);
  const thanks = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (done) thanks.current?.focus();
  }, [done]);

  // Ordering again from the menu brings the form back.
  useEffect(() => {
    if (count) setDone(null);
  }, [count]);

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!count) return;
    setDone({
      name: String(new FormData(e.currentTarget).get("name")).trim(),
      when: pickup ? `at ${pickup}` : time.total ? `in ${time.total} minutes` : "right away",
      branch: branch.address,
      total,
    });
    clear();
  };

  // With nothing chosen the clock shows one boat, so the wait is known up front.
  const shown = count ? time : minutesFor(1, branch);
  const parts = [
    { key: "wait", label: "Boats ahead of you", n: shown.wait },
    { key: "shape", label: "Rolling and filling", n: shown.shape },
    { key: "fire", label: "In the fire", n: shown.fire },
  ].filter((p) => p.n > 0);

  return (
    <section className={s.pickup} id="pickup" aria-labelledby="pickup-title">
      <div>
        <h2 id="pickup-title">Pick it up hot</h2>
        {pickup ? (
          <>
            <p className={`${s.big} ${s.bigTime}`}>{pickup}</p>
            <p className={s.waitText}>
              Everything comes out together with your football tray, 20 minutes before kick-off.
            </p>
          </>
        ) : (
          <>
            <p className={s.big}>
              {shown.total} <small>min</small>
            </p>
            {parts.length ? (
              <ul className={s.parts}>
                {parts.map((p) => (
                  <li key={p.key} data-part={p.key} style={{ flexGrow: p.n }}>
                    <b>{p.n}</b>
                    <span>{p.label}</span>
                  </li>
                ))}
              </ul>
            ) : null}
            <p className={s.waitText}>
              {!count
                ? `That is one boat at ${branch.name}. Six fit in the oven at a time.`
                : time.total
                  ? `For this order at ${branch.name}. Six fit in the oven at a time.`
                  : "Nothing to bake, so it is ready when you walk in."}
            </p>
          </>
        )}
      </div>

      {done ? (
        <div className={s.ticket} ref={thanks} tabIndex={-1} role="status">
          <h3>See you soon, {done.name}</h3>
          <p>
            Your order is ready {done.when} at {done.branch}. Pay {pounds(done.total)} at the
            counter, by card or cash.
          </p>
          <button type="button" className={s.button} onClick={() => setDone(null)}>
            Start another order
          </button>
        </div>
      ) : (
        <form className={s.ticket} onSubmit={send}>
          <h3>Your order</h3>
          {count ? (
            <ul className={s.lines}>
              {lines.map(({ qty, ...item }) => (
                <li key={item.id}>
                  <span>{item.name}</span>
                  <Add item={item} />
                  <b>{pounds(qty * item.pence)}</b>
                </li>
              ))}
              {tray ? (
                <li>
                  <span>
                    Football tray for {tray.people}
                    <small>
                      {trayBoats(tray.people)} boats{tray.meat ? "" : ", no meat"}, kick-off{" "}
                      {tray.kick}
                    </small>
                  </span>
                  <button type="button" className={s.textButton} onClick={() => setTray(null)}>
                    Remove
                  </button>
                  <b>{pounds(trayBoats(tray.people) * TRAY_BOAT)}</b>
                </li>
              ) : null}
            </ul>
          ) : (
            <div className={s.empty}>
              <p>Nothing on the peel yet. Start with one of these, or pick from the menu.</p>
              {[PIDES[0], PIDES[1], PIDES[5]].map((p) => (
                <button
                  type="button"
                  key={p.id}
                  onClick={() => change({ id: p.id, name: p.name, pence: p.pence, places: 1 }, 1)}
                >
                  {p.name} {pounds(p.pence)}
                </button>
              ))}
            </div>
          )}

          <fieldset className={s.where}>
            <legend>Which counter?</legend>
            {BRANCHES.map((b) => (
              <label key={b.id}>
                <input
                  type="radio"
                  name="branch"
                  value={b.id}
                  checked={b.id === branch.id}
                  onChange={() => setBranch(b.id)}
                />
                <span>
                  {b.name}
                  <small>{b.ahead ? "One oven round waiting" : "No queue"}</small>
                </span>
              </label>
            ))}
          </fieldset>

          <div className={s.fields}>
            <label>
              Name
              <input name="name" required pattern=".*\S.*" autoComplete="given-name" />
            </label>
            <label>
              Phone
              <input name="phone" type="tel" required autoComplete="tel" pattern="[0-9 +]{7,}" />
            </label>
          </div>
          <button type="submit" className={s.button} disabled={!count}>
            {count ? "Order for pickup" : "Choose something first"} <b>{pounds(total)}</b>
          </button>
          <p>Pay at the counter, by card or cash.</p>
        </form>
      )}
    </section>
  );
}
