"use client";

import type { CSSProperties } from "react";
import s from "./dash-kitchen.module.css";
import { hhmm, type Kitchen, stations, type Ticket } from "./kitchen";

/** Minutes shown before now. The width of a minute is set in the stylesheet. */
const PAST = 1;
const min = (from: number, to: number) => (to - from) / 60;

/** What each station does and when. Bars of one ticket all end at the same moment. */
export function Times({
  k,
  chosen,
  pick,
}: {
  k: Kitchen;
  chosen?: Ticket;
  pick: (id: number) => void;
}) {
  const start = k.now - PAST * 60;
  const marks = Array.from({ length: 7 }, (_, i) => (Math.floor(k.now / 300) + 1 + i) * 300);
  const bars = k.rail.flatMap((t) => t.bars.map((bar) => ({ ...bar, t })));
  return (
    <section className={s.times} aria-label="When each dish starts">
      <div className={s.names}>
        {stations.map((st) => (
          <h2 key={st.id} style={{ "--places": st.places } as CSSProperties}>
            {st.name}
          </h2>
        ))}
      </div>
      <div className={s.plan}>
        <p className={s.axis} aria-hidden="true">
          <span className={s.nowMark}>Now</span>
          {marks.map((m) => (
            <span
              key={m}
              data-near={min(k.now, m) < 1.6 || undefined}
              style={{ "--m": min(start, m) } as CSSProperties}
            >
              {hhmm(m)}
            </span>
          ))}
        </p>
        {stations.map((st) => (
          <ul key={st.id} className={s.lanes} style={{ "--places": st.places } as CSSProperties}>
            {bars
              .filter((b) => b.station === st.id && b.end > k.now)
              .map((b) => {
                const from = Math.max(b.start, start);
                const line = b.t.lines[b.line];
                return (
                  <li
                    key={`${b.t.id}-${b.line}`}
                    className={s.slot}
                    data-picked={b.t.id === chosen?.id || undefined}
                    style={
                      {
                        "--m": min(start, from),
                        "--long": min(from, b.end),
                        "--place": b.place,
                        "--skip": Math.max(0, min(from, k.now)),
                      } as CSSProperties
                    }
                  >
                    {/* The mouse can pick a ticket here too; keys do it on the rail. */}
                    <span className={s.slotFace} onPointerDown={() => pick(b.t.id)}>
                      <b>{b.t.table}</b> <span className={s.slotDish}>{line.dish}</span>
                      <span className={s.hidden}>
                        , start {hhmm(b.start)}, ready {hhmm(b.end)}
                      </span>
                    </span>
                  </li>
                );
              })}
          </ul>
        ))}
        <span className={s.nowLine} aria-hidden="true" />
        {chosen?.ready != null && chosen.ready > k.now && (
          <p
            className={s.together}
            data-early={min(k.now, chosen.ready) < 7 || undefined}
            style={{ "--m": min(start, chosen.ready) } as CSSProperties}
          >
            <span>
              Table {chosen.table} together at {hhmm(chosen.ready)}
            </span>
          </p>
        )}
      </div>
    </section>
  );
}
