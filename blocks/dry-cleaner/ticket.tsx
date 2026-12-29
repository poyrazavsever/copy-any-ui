"use client";

import { Check, Minus, Plus } from "lucide-react";
import s from "./dry-cleaner.module.css";
import { DAYS, HELD_NUMBER, pounds, SUNDAY, short } from "./goods";
import { Pin } from "./pin";
import { useTicket } from "./ticket-context";

/** The small ticket in the header: always in view, always right. */
export function TicketStub() {
  const { pieces, total, ready } = useTicket();
  return (
    <a className={s.stub} href="#ticket">
      <span className={s.srOnly}>Your ticket: </span>
      {pieces === 0 ? (
        "Empty ticket"
      ) : (
        <>
          <span>
            {pieces} <span className={s.stubWord}>{pieces === 1 ? "piece" : "pieces"}</span>
          </span>
          <span>{pounds(total)}</span>
          <span>{short(ready)}</span>
        </>
      )}
    </a>
  );
}

export function Ticket() {
  const t = useTicket();
  const crossesSunday = t.days.includes(SUNDAY);
  const names = t.slow.map(({ piece, count }) =>
    (count > 1 ? piece.many : piece.name).toLowerCase(),
  );

  return (
    <section className={s.ticket} id="ticket" aria-labelledby="ticket-title">
      <Pin className={s.ticketPin} />

      <div className={s.when}>
        <h2 id="ticket-title">Your ticket</h2>
        <fieldset>
          <legend>I come in on</legend>
          <div className={s.dayPick}>
            {DAYS.map((name, index) => (
              <label key={name}>
                <input
                  type="radio"
                  name="dc-day"
                  checked={t.day === index}
                  disabled={index === SUNDAY}
                  onChange={() => t.setDay(index)}
                  aria-label={index === SUNDAY ? "Sunday, closed" : name}
                />
                <span aria-hidden="true">{name.slice(0, 2)}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>I need it</legend>
          <div className={s.speed}>
            <label>
              <input
                type="radio"
                name="dc-speed"
                checked={!t.express}
                onChange={() => t.setExpress(false)}
              />
              <span>Normal</span>
            </label>
            <label>
              <input
                type="radio"
                name="dc-speed"
                checked={t.express}
                onChange={() => t.setExpress(true)}
              />
              <span>Express, half again</span>
            </label>
          </div>
        </fieldset>
      </div>

      <div className={s.what}>
        {t.lines.length === 0 ? (
          <p className={s.empty}>Nothing on it yet. Tap a piece on the rail and it lands here.</p>
        ) : (
          <ul data-few={t.lines.length < 5 || undefined}>
            {t.lines.map(({ piece, count, amount }) => (
              <li key={piece.id}>
                <span>{count > 1 ? piece.many : piece.name}</span>
                <span className={s.stepper}>
                  <button
                    type="button"
                    onClick={() => t.change(piece.id, -1)}
                    aria-label={`One ${piece.name.toLowerCase()} less`}
                  >
                    <Minus aria-hidden="true" size={16} strokeWidth={2.25} />
                  </button>
                  <b>{count}</b>
                  <button
                    type="button"
                    onClick={() => t.change(piece.id, 1)}
                    aria-label={`One ${piece.name.toLowerCase()} more`}
                  >
                    <Plus aria-hidden="true" size={16} strokeWidth={2.25} />
                  </button>
                </span>
                <b className={s.amount}>{pounds(amount)}</b>
              </li>
            ))}
            {t.extra > 0 && (
              <li>
                <span>Express</span>
                <b className={s.amount}>{pounds(t.extra)}</b>
              </li>
            )}
          </ul>
        )}
        {t.lines.length > 0 && t.lines.length < 3 && (
          <p className={s.slow}>Anything else? Tap it on the rail.</p>
        )}
        {t.express && names.length > 0 && (
          <p className={s.slow}>
            No express for {names.join(", ")}: that takes five open days, at the normal price.
          </p>
        )}
      </div>

      <div className={s.ready}>
        <p className={s.readyDay}>
          <span>{t.pieces === 0 ? "Come in on" : "Ready from noon on"}</span>
          <strong>{DAYS[t.pieces === 0 ? t.day : t.ready]}</strong>
        </p>
        <ol className={s.trail} aria-label="Days until it is ready">
          {t.days.map((day) => (
            <li key={day} data-shut={day === SUNDAY || undefined}>
              {short(day)}
              {day === SUNDAY && <span className={s.srOnly}>, closed</span>}
            </li>
          ))}
        </ol>
        <p className={s.total}>
          <span>
            {t.pieces} {t.pieces === 1 ? "piece" : "pieces"}
          </span>
          <b>{pounds(t.total)}</b>
        </p>
        {t.fresh ? (
          <p className={s.held} role="status">
            <Check aria-hidden="true" size={20} strokeWidth={2.25} />
            <span>
              Ticket <b>{HELD_NUMBER}</b> is yours. Say the number at the counter.
            </span>
          </p>
        ) : (
          <button type="button" className={s.keep} disabled={t.pieces === 0} onClick={t.hold}>
            {t.held ? `Update ticket ${HELD_NUMBER}` : "Keep this ticket"}
          </button>
        )}
        <p className={s.small}>
          {crossesSunday
            ? "We are closed on Sunday, so it does not count."
            : "Pay when you collect."}
        </p>
      </div>
    </section>
  );
}
