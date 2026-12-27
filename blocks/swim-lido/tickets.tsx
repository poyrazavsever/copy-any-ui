"use client";

import { Minus, Plus } from "lucide-react";
import { type CSSProperties, useState } from "react";
import { cards, pounds, SEASON_WEEKS, season, type TicketId, tickets } from "./lido";
import s from "./swim-lido.module.css";

function Till() {
  const [count, setCount] = useState<Record<TicketId, number>>({ adult: 1, less: 0, child: 0 });
  const [bought, setBought] = useState("");
  const people = tickets.reduce((n, t) => n + count[t.id], 0);
  const total = tickets.reduce((n, t) => n + count[t.id] * t.price, 0);
  const put = (id: TicketId, by: number) => {
    setBought("");
    setCount((c) => ({ ...c, [id]: Math.min(9, Math.max(0, c[id] + by)) }));
  };
  return (
    <form
      className={s.till}
      onSubmit={(e) => {
        e.preventDefault();
        setBought(`${people} ${people === 1 ? "swim" : "swims"}, ${pounds(total)}`);
      }}
    >
      <h3>One swim</h3>
      <ul>
        {tickets.map((t) => (
          <li key={t.id}>
            <div>
              <b>{t.name}</b>
              <span>{t.note}</span>
            </div>
            <strong>{pounds(t.price)}</strong>
            <div className={s.stepper}>
              <button
                type="button"
                aria-label={`One less: ${t.name}`}
                disabled={!count[t.id]}
                onClick={() => put(t.id, -1)}
              >
                <Minus aria-hidden="true" />
              </button>
              <output aria-label={`${t.name} tickets`}>{count[t.id]}</output>
              <button
                type="button"
                aria-label={`One more: ${t.name}`}
                disabled={count[t.id] === 9}
                onClick={() => put(t.id, 1)}
              >
                <Plus aria-hidden="true" />
              </button>
            </div>
          </li>
        ))}
      </ul>
      <button type="submit" className={s.button} disabled={!people}>
        Buy for {pounds(total)}
      </button>
      <p role="status">
        {bought ? `Done: ${bought}. Good on any day until 19 September.` : "Good on any day."}
      </p>
    </form>
  );
}

export function Tickets() {
  const [who, setWho] = useState(0);
  const [perWeek, setPerWeek] = useState(2);
  const card = cards[who];
  const sum = season(perWeek, card);
  const rows = Array.from({ length: 6 }, (_, r) => r);
  const columns = Array.from({ length: SEASON_WEEKS }, (_, w) => w);

  return (
    <section id="tickets" className={s.deck} data-deck aria-labelledby="tickets-title">
      <h2 id="tickets-title">Pay by the swim, or once and forget it</h2>
      <div className={s.prices}>
        <Till />
        <div className={s.card}>
          <div className={s.cardHead}>
            <h3>The season card</h3>
            <strong>{pounds(card.price)}</strong>
          </div>
          <fieldset className={s.pick}>
            <legend className={s.hidden}>Whose card</legend>
            {cards.map((c, i) => (
              <label key={c.id}>
                <input type="radio" name="card" checked={who === i} onChange={() => setWho(i)} />
                <span>{c.name}</span>
              </label>
            ))}
          </fieldset>
          <label className={s.often}>
            <span>
              I swim <b>{perWeek === 1 ? "once" : perWeek === 2 ? "twice" : `${perWeek} times`}</b>{" "}
              a week
            </span>
            <input
              type="range"
              className={s.float}
              min={1}
              max={6}
              value={perWeek}
              onChange={(e) => setPerWeek(Number(e.target.value))}
              style={{ "--at": (perWeek - 1) / 5 } as CSSProperties}
            />
          </label>
          <div
            className={s.beads}
            role="img"
            aria-label={`${sum.swims} swims in ${SEASON_WEEKS} weeks. The first ${Math.min(sum.even, sum.swims)} pay for the card.`}
          >
            {rows.map((r) => (
              <div key={`row ${r}`} data-bare={r >= perWeek || undefined}>
                {r < perWeek &&
                  columns.map((w) => (
                    <i key={`week ${w}`} data-free={w * perWeek + r >= sum.even || undefined} />
                  ))}
              </div>
            ))}
          </div>
          <p className={s.verdict} aria-live="polite">
            {sum.saves > 0 ? (
              <>
                <b>
                  The card saves you {pounds(sum.saves)}. It has paid for itself in week{" "}
                  {sum.paidIn}.
                </b>{" "}
                {sum.swims} tickets would be {pounds(sum.singles)}.
              </>
            ) : (
              <>
                <b>Buy tickets. You keep {pounds(-sum.saves)}.</b> The card pays from {sum.even}{" "}
                swims, and you make {sum.swims}.
              </>
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
