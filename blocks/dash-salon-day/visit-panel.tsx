"use client";

import { Check, Minus, Plus } from "lucide-react";
import type { CSSProperties } from "react";
import s from "./dash-salon-day.module.css";
import { type Bowl, clock, due, end, extras, pounds, STEP, stylists, type Visit } from "./data";

function Formula({ bowls }: { bowls: Bowl[] }) {
  return (
    <section className={s.formula}>
      <h3>Colour formula</h3>
      {bowls.map((bowl) => (
        <div key={bowl.title}>
          <p>{bowl.title}</p>
          <ul>
            {bowl.parts.map((part) => (
              <li
                key={part.name}
                style={{ "--share": part.amount, "--tone": part.tone } as CSSProperties}
              >
                <span>{part.name}</span>
                <b>
                  {part.amount} {part.unit}
                </b>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

export function VisitPanel({
  visit: v,
  onEdit,
  onMove,
  onCheckOut,
  onCancel,
}: {
  visit: Visit;
  onEdit: (part: Partial<Visit>) => void;
  onMove: (stylist: number, start: number) => void;
  onCheckOut: () => void;
  onCancel: () => void;
}) {
  const bought = extras.filter((e) => v.extras.includes(e.id));
  return (
    <>
      <div className={s.band} data-kind={v.kind} data-status={v.status}>
        <h2>{v.name}</h2>
        <p>{v.service}</p>
        <p>
          {clock(v.start)} to {clock(end(v))} with {stylists[v.stylist].name}
        </p>
      </div>

      {v.status === "booked" && (
        <div className={s.shift}>
          <label>
            <span className={s.hidden}>Stylist</span>
            <select value={v.stylist} onChange={(e) => onMove(Number(e.target.value), v.start)}>
              {stylists.map((who, i) => (
                <option key={who.name} value={i}>
                  {who.name}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            aria-label="15 minutes earlier"
            onClick={() => onMove(v.stylist, v.start - STEP)}
          >
            <Minus aria-hidden />
          </button>
          <output aria-label="Starts at">{clock(v.start)}</output>
          <button
            type="button"
            aria-label="15 minutes later"
            onClick={() => onMove(v.stylist, v.start + STEP)}
          >
            <Plus aria-hidden />
          </button>
        </div>
      )}

      <label className={s.field}>
        Notes
        <textarea rows={2} value={v.note} onChange={(e) => onEdit({ note: e.target.value })} />
      </label>

      {v.bowls && <Formula bowls={v.bowls} />}

      {v.status === "chair" && (
        <section className={s.pay}>
          <h3>Payment</h3>
          <p className={s.payLine}>
            <span>{v.service}</span>
            <b>{pounds(v.price)}</b>
          </p>
          {extras.map((extra) => (
            <label key={extra.id} className={s.payLine}>
              <input
                type="checkbox"
                checked={v.extras.includes(extra.id)}
                onChange={(e) =>
                  onEdit({
                    extras: e.target.checked
                      ? [...v.extras, extra.id]
                      : v.extras.filter((id) => id !== extra.id),
                  })
                }
              />
              <span>{extra.name}</span>
              <b>{pounds(extra.price)}</b>
            </label>
          ))}
          <fieldset className={s.method}>
            <legend className={s.hidden}>Paid by</legend>
            {(["card", "cash"] as const).map((way) => (
              <label key={way}>
                <input
                  type="radio"
                  name="method"
                  checked={v.method === way}
                  onChange={() => onEdit({ method: way })}
                />
                <span>{way === "card" ? "Card" : "Cash"}</span>
              </label>
            ))}
          </fieldset>
          <button type="button" className={s.primary} onClick={onCheckOut}>
            <span>Check out</span>
            <b>{pounds(due(v))}</b>
          </button>
        </section>
      )}

      {v.status === "done" && (
        <section className={s.pay}>
          <h3>Payment</h3>
          <p className={s.payLine}>
            <span>{v.service}</span>
            <b>{pounds(v.price)}</b>
          </p>
          {bought.map((extra) => (
            <p key={extra.id} className={s.payLine}>
              <span>{extra.name}</span>
              <b>{pounds(extra.price)}</b>
            </p>
          ))}
          <p className={s.paid}>
            <Check aria-hidden />
            <span>Paid by {v.method}</span>
            <b>{pounds(due(v))}</b>
          </p>
        </section>
      )}

      {v.status === "booked" && (
        <section className={s.pay}>
          <h3>Payment</h3>
          <p className={s.payLine}>
            <span>{v.service}, to pay after</span>
            <b>{pounds(due(v))}</b>
          </p>
          <div className={s.pair}>
            <button
              type="button"
              className={s.primary}
              aria-pressed={v.here ?? false}
              onClick={() => onEdit({ here: !v.here })}
            >
              {v.here ? (
                <>
                  <Check aria-hidden /> Waiting here
                </>
              ) : (
                "Has arrived"
              )}
            </button>
            <button type="button" className={s.quiet} onClick={onCancel}>
              Cancel visit
            </button>
          </div>
        </section>
      )}
    </>
  );
}
